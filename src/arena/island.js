// Arena adaptations of the street and service jobs. The visible mark belongs
// to the fighter. It records things like a filed case, a stop or a loose seam.
// All choices below use the same pre-hit state, including prediction bonuses.
const move = (text, play) => ({ text, play });
const fry = me => me.mark === 'Stir-fry';
const hooked = me => me.mark === 'Hooked';
const loose = me => me.mark === 'Loose thread';
const stamp = me => me.mark === 'Stamped';
const directions = ['Inbound', 'Outbound'];
const delivery = step => directions[step > 0 ? 1 : 0];
const lesson = step => ['Approach', 'Hold', 'Retreat'][step + 1];
const sights = [null, 'Sighted close', 'Sighted mid', 'Sighted far'];
const inSights = ({ me, range }) => me.mark === 'Marked' || me.mark === sights[range];

// Counts are encoded as short chips, keeping the server's fighter record small.
const drops = [null, '1 raindrop', '2 raindrops'];
const cuts = [null, '1 cut', '2 cuts', '3 cuts'];
const stops = [null, '1 · Orchard', '2 · Somerset', '3 · Dhoby Ghaut'];
const count = (me, labels) => Math.max(0, labels.indexOf(me.mark));
const add = (me, labels, n = 1) => labels[Math.min(labels.length - 1, count(me, labels) + n)];
const flowers = me => me.mark ? me.mark.split(' · ') : [];
const pick = (me, flower) => [...new Set([...flowers(me), flower])].join(' · ');
const trapped = ({ me, theirStep }) => me.mark === 'Tight net' || (me.mark === 'Net set' && theirStep !== 0);

export const profiles = {
  hawker: {
    role: 'Wok brawler', resource: 'Heat',
    line: 'Extra chilli, can?',
    plan: 'Sweep at 3 Heat. Keep the wok hot for Dinner Rush or serve the meal to recover.',
    counter: 'Back away to slow Heat gain. Guard against Dinner Rush when the wok is hot.',
    Z: move('Hit 13. Gain 2 Heat up close or 1 elsewhere. Stir-fry adds 3 burn.', ({ me, range }) =>
      ({ hit: 13, gain: range === 1 ? 2 : 1, burn: fry(me) ? 3 : 0 })),
    X: move('Hit 16 plus 2 per Heat spent. Spend all. At 3 or more, start a stir-fry.', ({ me }) =>
      ({ hit: 16 + 2 * me.charge, spend: me.charge, ...(me.charge >= 3 && { mark: 'Stir-fry' }) })),
    C: move('Block 13 and hit 5. Serve a stir-fry to heal 7 and end it.', ({ me }) =>
      ({ block: 13, hit: 5, ...(fry(me) && { heal: 7, mark: null, label: 'Meal served' }) })),
    T: move('Hit 17 and gain 2 Heat. With a stir-fry, 7 damage pierces block.', ({ me }) =>
      ({ hit: 17, gain: 2, pierce: fry(me) ? 7 : 0 })),
    B: move('Hit 25. Finish a stir-fry to hit 33 instead.', ({ me }) =>
      ({ hit: fry(me) ? 33 : 25, mark: null })),
  },

  fisher: {
    role: 'Hook duellist', resource: 'Tension',
    line: 'Eh, the float just dipped.',
    plan: 'Hook a rival, then step back as you reel. Save Tension for Prize Catch if hurt.',
    counter: 'Approach to deny long casts. Guard when the hook and high Tension line up.',
    Z: move('Hit 14 and set a hook. Gain 1 Tension, or 2 at far range.', ({ range }) =>
      ({ hit: 14, gain: range === 3 ? 2 : 1, mark: 'Hooked' })),
    X: move('Pull 1 closer. Hit 15 plus 2 per Tension spent. Spend all. Retreat with a hook for +5, then unhook.',
      ({ me, step }) => ({ hit: 15 + 2 * me.charge + (hooked(me) && step === 1 ? 5 : 0),
        spend: me.charge, shift: -1, mark: null })),
    C: move('Block 12 and hit 6. Gain 2 Tension if the rival is close.', ({ range }) =>
      ({ block: 12, hit: 6, gain: range === 1 ? 2 : 0 })),
    T: move('Hit 15, heal 4 and open the gap by 1. Keep the hook in place.', { hit: 15, heal: 4, shift: 1 }),
    B: move('Hit 24. With a hook, spend all Tension to heal 2 per point and unhook.', ({ me }) =>
      ({ hit: 24, ...(hooked(me) && { heal: 2 * me.charge, spend: me.charge, mark: null }) })),
  },

  tailor: {
    role: 'Seam breaker', resource: 'Stitches',
    line: 'Mind the loose thread.',
    plan: 'Unpick a seam and choose between a protective lining and a tearing finish.',
    counter: 'Guard against Unpick Seam to prevent exposure. Keep a defence ready for the loose thread.',
    Z: move('Hit 14. Gain 1 Stitch, or 3 with a loose thread.', ({ me }) =>
      ({ hit: 14, gain: loose(me) ? 3 : 1 })),
    X: move('Hit 15 plus 2 per Stitch spent. Spend all. Expose for 4 and leave a loose thread.', ({ me }) =>
      ({ hit: 15 + 2 * me.charge, spend: me.charge, expose: 4, mark: 'Loose thread' })),
    C: move('Block 13 and hit 5. Sew up a loose thread to heal 7.', ({ me }) =>
      ({ block: 13, hit: 5, ...(loose(me) && { mark: null, heal: 7 }) })),
    T: move('Hit 12, heal 7 and gain 1 Stitch. Keep any loose thread.', { hit: 12, heal: 7, gain: 1 }),
    B: move('Hit 25. Tear a loose thread to pierce 7 block and add 6 burn.', ({ me }) =>
      ({ hit: 25, ...(loose(me) && { mark: null, pierce: 7, burn: 6, label: 'Seam torn' }) })),
  },

  delivery_rider: {
    role: 'Mobile finisher', resource: 'Momentum',
    line: 'Your order is two minutes away!',
    plan: 'Swing your bag from the e-scooter. Reverse direction for Express Delivery and hit harder when your rival drops below 35 life.',
    counter: 'Root the rider before the return trip. Guard the bag swing when your life drops below 35.',
    Z: move('Hit 14. Step to set an inbound or outbound route and gain 2 Momentum. Holding gains 1.',
      ({ step }) => ({ hit: 14, gain: step ? 2 : 1, ...(step && { mark: delivery(step) }) })),
    X: move('Hit 15 +2 per Momentum. Spend all. Reverse course or step in Express Lane for +4 and refund up to 2.',
      ({ me, step }) => {
        const routed = step !== 0 && (me.mark === 'Express lane' || me.mark === delivery(-step));
        return { hit: 15 + 2 * me.charge + (routed ? 4 : 0), spend: me.charge, mark: null,
          ...(routed && { gain: Math.min(2, me.charge), label: 'Delivered' }) };
      }),
    C: move('Hit 7 and block 9. Retreat to block 15 instead. Keep your route.', ({ step }) =>
      ({ hit: 7, block: step === 1 ? 15 : 9 })),
    T: move('Hit 17 and gain 2 Momentum. Open an express lane for a delivery in either direction.',
      { hit: 17, gain: 2, mark: 'Express lane' }),
    B: {
      text: 'Ride the e-scooter throughout the duel. Bag strikes deal 28% more damage when your rival starts the round below 35 life.',
      passive: ({ foe }, attack) => foe.hp < 35 && attack.hit
        ? { ...attack, hit: attack.hit * 1.28, label: attack.label || 'Slingbag strike' } : attack,
      legacy: ({ foe }) => ({ hit: foe.hp <= 35 ? 33 : 24, shift: -1, label: 'Scooter charge' }),
    },
  },

  tuition_teacher: {
    role: 'Pattern reader', resource: 'Revision',
    line: 'We did this one last week.',
    plan: 'Note the other player’s step. Quiz them on a repeat or correct a change with the red pen.',
    counter: 'Vary your steps after Worked Example. When the red pen is ready, repeating can be safer.',
    Z: move('Hit 14 and gain 2 Revision. Note whether the rival approaches, holds or retreats.', ({ theirStep }) =>
      ({ hit: 14, gain: 2, mark: lesson(theirStep) })),
    X: move('Hit 16 plus 1 per Revision spent. Spend all. If the step matches your note, add 8. Clear note.',
      ({ me, theirStep }) => ({ hit: 16 + me.charge + (me.mark === lesson(theirStep) ? 8 : 0),
        spend: me.charge, mark: null })),
    C: move('Heal 9, hit 8 and gain 2 Revision. Keep your note.', { heal: 9, hit: 8, gain: 2 }),
    T: move('Hit 16. If the rival changes the noted step, expose for 6. Record this step.', ({ me, theirStep }) =>
      ({ hit: 16, expose: me.mark && me.mark !== lesson(theirStep) ? 6 : 0, mark: lesson(theirStep) })),
    B: move('Hit 25. At 5 Revision, hit 32 and pierce 8 block. Keep your Revision.', ({ me }) =>
      me.charge === 5 ? { hit: 32, pierce: 8, label: 'Full marks' } : { hit: 25 }),
  },

  civil_servant: {
    role: 'Counter specialist', resource: 'Resolve',
    line: 'Please take a queue number.',
    plan: 'Open a case and stamp it at the counter. A stamped file lets you strike from cover.',
    counter: 'Guard when a case opens to deny a counter stamp. Watch for File a Report as a backup.',
    Z: move('Hit 14 and open a case. Gain 1 Resolve. Keep an existing stamp.', ({ me }) =>
      ({ hit: 14, gain: 1, mark: stamp(me) ? me.mark : 'Case open' })),
    X: move('Hit 14 plus 2 per Resolve spent. Spend all. Close a stamped case for 6 block.', ({ me }) =>
      ({ hit: 14 + 2 * me.charge, spend: me.charge, ...(stamp(me) && { block: 6, mark: null }) })),
    C: move('Block 14. Against any move except Guard, hit 6, gain 2 Resolve and stamp an open case.',
      ({ me, reply }) => ({ block: 14, ...(reply !== 'G' && { hit: 6, gain: 2,
        ...(me.mark === 'Case open' && { mark: 'Stamped' }) }) })),
    T: move('Hit 17 and gain 2 Resolve. Stamp an open case even against Guard.', ({ me }) =>
      ({ hit: 17, gain: 2, ...(me.mark === 'Case open' && { mark: 'Stamped' }) })),
    B: move('Hit 23 and block 3. Approve a stamped case for 11 block instead.', ({ me }) =>
      ({ hit: 23, block: stamp(me) ? 11 : 3, ...(stamp(me) && { mark: null, label: 'Approved' }) })),
  },

  policeman: {
    role: 'Patrol interceptor', resource: 'Composure',
    line: 'Everyone, give us some space.',
    plan: 'Save Apprehend for a rival’s ultimate. Follow a successful arrest with Baton Check.',
    counter: 'Bait Apprehend with a smaller move, then use your ultimate while it cools.',
    Z: move('Hit 14 and gain 2 Composure. Expose a rooted rival for 5.', ({ foe }) =>
      ({ hit: 14, gain: 2, expose: foe.root ? 5 : 0 })),
    X: move('Hit 15 plus 1 per Composure spent. Spend all and root. Against an ultimate, block 12 too.',
      ({ me, reply }) => ({ hit: 15 + me.charge, spend: me.charge, root: true,
        ...(reply === 'B' && { block: 12, label: 'Intercepted' }) })),
    C: move('Block 13 and hit 5. Gain 2 Composure if the rival approaches.', ({ theirStep }) =>
      ({ block: 13, hit: 5, gain: theirStep === -1 ? 2 : 0 })),
    T: move('Hit 18 and push back 1. Drain 1 charge if they use their class technique.', ({ reply }) =>
      ({ hit: 18, shift: 1, drain: reply === 'T' ? 1 : 0 })),
    B: move('Hit 25 and push back 1. Hit 32 instead if the rival steps closer.', ({ theirStep }) =>
      ({ hit: theirStep === -1 ? 32 : 25, shift: 1 })),
  },

  ns_regular: {
    role: 'Section marksman', resource: 'Focus',
    line: 'Covering the next crossing.',
    plan: 'Sight the current range. Advance when they retreat to maintain that gap for Precision Fire.',
    counter: 'Change range after Sighting Shot. Guard after Mark the Target since it tracks at any distance.',
    Z: move('Hit 14 and gain 2 Focus. Set your sights to the current range.', ({ range }) =>
      ({ hit: 14, gain: 2, mark: sights[range] })),
    X: move('Hit 16 plus 1 per Focus. Spend all and clear aim. Add 8 at the sighted range or against a mark.',
      ctx => ({ hit: 16 + ctx.me.charge + (inSights(ctx) ? 8 : 0), spend: ctx.me.charge, mark: null })),
    C: move('Heal 10 and block 8. Gain 1 Focus and keep aim.', { heal: 10, block: 8, gain: 1 }),
    T: move('Hit 17 with 7 pierce. Replace your sights with a mark that tracks at any range.',
      { hit: 17, pierce: 7, mark: 'Marked' }),
    B: move('Hit 25 and clear aim. At the sighted range or against a mark, hit 31 and root. Keep Focus.',
      ctx => ({ hit: inSights(ctx) ? 31 : 25, root: inSights(ctx), mark: null })),
  },

  unemployed: {
    role: 'Umbrella defender', resource: 'Ingenuity',
    line: 'Rain or shine, I’m free today.',
    plan: 'Catch rain with Take Shelter. Use it to rust armour or save the drops for a recovery.',
    counter: 'Guard against Make It Work to stop rust. Take Shelter catches no rain against Guard.',
    Z: move('Hit 14 and gain 2 Ingenuity. After Guard or Take Shelter, pierce 7 block.', ({ me }) =>
      ({ hit: 14, gain: 2, pierce: me.last === 'G' || me.last === 'C' ? 7 : 0 })),
    X: move('Spend all Ingenuity and rain. Hit 15 plus 2 per Ingenuity. Rust armour for 3 exposure per drop.',
      ({ me }) => ({ hit: 15 + 2 * me.charge, spend: me.charge, expose: 3 * count(me, drops), mark: null })),
    C: move('Hit 4 and block 14. Catch 1 drop, 2 against an ultimate or none against Guard. Store up to 2.',
      ({ me, reply }) => ({ hit: 4, block: 14, mark: add(me, drops, reply === 'G' ? 0 : reply === 'B' ? 2 : 1) })),
    T: move('Hit 11, heal 8 and collect 1 drop, up to 2.', ({ me }) =>
      ({ hit: 11, heal: 8, mark: add(me, drops) })),
    B: move('Hit 23 and use all your drops to heal 5 per drop.', ({ me }) =>
      ({ hit: 23, heal: 5 * count(me, drops), mark: null })),
  },

  firefighter: {
    role: 'Hose controller', resource: 'Pressure',
    line: 'Stand clear of the hose!',
    plan: 'Pin the rival with Cool the Hotspot, then sweep them away with a high-pressure jet.',
    counter: 'Guard the first spray to avoid a root. Close in to reduce Pressure gain.',
    Z: move('Hit 14 and gain 1 Pressure, or 2 at far range. Pierce 6 block after Protective Gear.', ({ me, range }) =>
      ({ hit: 14, gain: range === 3 ? 2 : 1, pierce: me.last === 'C' ? 6 : 0 })),
    X: move('Hit 16 plus 2 per Pressure spent. Spend all. Push back 1 and hit a rooted rival for 4 extra.',
      ({ me, foe }) => ({ hit: 16 + 2 * me.charge + (foe.root ? 4 : 0), spend: me.charge, shift: 1 })),
    C: move('Block 15 and hit 4. Push back 1 to make room for the nozzle.', { block: 15, hit: 4, shift: 1 }),
    T: move('Hit 16 and root the rival. Build 2 Pressure for the next sweep.', { hit: 16, root: true, gain: 2 }),
    B: move('Hit 27 and root the rival. Refill 3 Pressure if they try to approach.', ({ theirStep }) =>
      ({ hit: 27, root: true, gain: theirStep === -1 ? 3 : 0 })),
  },

  staff_nurse: {
    role: 'Triage medic', resource: 'Readiness',
    line: 'Let me check your pulse.',
    plan: 'Pack a dressing before life falls below half. Stabilise gains extra healing in an emergency.',
    counter: 'Keep a big hit ready just above half life. At low life the nurse can use a packed dressing.',
    Z: move('Hit 13 and gain 2 Readiness. Below 50 life, reduce Rapid Response cooldown by 1 round.',
      ({ me }) => ({ hit: 13, gain: 2, ...(me.hp < 50 && { refresh: 'B' }) })),
    X: move('Hit 15 plus 1 per Readiness spent. Spend all. Heal 4, or use a dressing below 50 life to heal 11.',
      ({ me }) => ({ hit: 15 + me.charge, spend: me.charge, heal: 4,
        ...(me.mark && me.hp < 50 && { heal: 11, mark: null, label: 'Emergency care' }) })),
    C: move('Block 10. At 50 life or more, heal 6 and pack a dressing. Below 50, heal 10 instead.',
      ({ me }) => ({ block: 10, ...(me.hp >= 50 ? { heal: 6, mark: 'Dressing' } : { heal: 10 }) })),
    T: move('Hit 10 and block 9. Use a packed dressing to heal 6 at any life.', ({ me }) =>
      ({ hit: 10, block: 9, ...(me.mark && { heal: 6, mark: null }) })),
    B: move('Hit 23, heal 6 and pack a fresh dressing. You can carry one.', { hit: 23, heal: 6, mark: 'Dressing' }),
  },

  estate_technician: {
    role: 'Armour mechanic', resource: 'Torque',
    line: 'Which block called for repairs?',
    plan: 'Loosen the armour and strike the exposed fault with Overtime. Tap twice to bring Overtime back sooner.',
    counter: 'Guard a spanner attack that causes exposure. Overtime loses power without a fault.',
    Z: move('Hit 14 and gain 2 Torque. Loosen a bolt or remove a loose one to cut Overtime cooldown by 1 round.',
      ({ me }) => ({ hit: 14, gain: 2, ...(me.mark ? { mark: null, refresh: 'B', label: 'Bolt out' }
        : { mark: 'Loose bolt' }) })),
    X: move('Hit 15 plus 1 per Torque spent. Spend all to expose for 4 plus 1 per point spent.', ({ me }) =>
      ({ hit: 15 + me.charge, spend: me.charge, expose: 4 + me.charge })),
    C: move('Hit 5 and block 13. Gain 2 Torque with a loose bolt, or 1 without.', ({ me }) =>
      ({ hit: 5, block: 13, gain: me.mark ? 2 : 1 })),
    T: move('Hit 12, block 5 and expose the rival for 4. Loosen a bolt.', { hit: 12, block: 5, expose: 4, mark: 'Loose bolt' }),
    B: move('Hit 24 and block 3. Against an exposed rival, 10 damage pierces block.', ({ foe }) =>
      ({ hit: 24, block: 3, pierce: foe.expose > 0 ? 10 : 0 })),
  },

  bus_captain: {
    role: 'Route defender', resource: 'Control',
    line: 'Please move to the rear.',
    plan: 'Drive the bus to three stops for a stronger Smooth Turn, or turn back early to catch a retreating rival.',
    counter: 'Watch the route. Guard the bus at the third stop or lure the captain into spending a stop early.',
    Z: move('Hit 14 and gain 2 Control. Start your route at Orchard if you have no stops.', ({ me }) =>
      ({ hit: 14, gain: 2, mark: me.mark || stops[1] })),
    X: move('Hit 15 plus 2 per Control spent. Spend all. Use 1 stop to pull closer by 1 and root.', ({ me }) =>
      ({ hit: 15 + 2 * me.charge, spend: me.charge,
        ...(me.mark && { shift: -1, root: true, mark: stops[count(me, stops) - 1] }) })),
    C: move('Block 14, hit 5 and call at the next stop, up to 3.', ({ me }) =>
      ({ block: 14, hit: 5, mark: add(me, stops) })),
    T: move('Hit 17, gain 1 Control and add 1 stop, up to 3. Root an approaching rival.', ({ me, theirStep }) =>
      ({ hit: 17, gain: 1, mark: add(me, stops), root: theirStep === -1 })),
    B: {
      text: 'Drive the bus throughout the duel. At 3 stops, your next Smooth Turn rams for 30% more damage, blocks 10 and clears the route.',
      passive: ({ me, move }, attack) => move === 'Z' && me.mark === stops[3]
        ? { ...attack, hit: attack.hit * 1.3, block: 10, mark: null, label: 'Interchange ram' } : attack,
      // Give the ghost a reason to finish the loop instead of always
      // spending the second stop on U-turn.
      priority: (me, action) => me.mark === stops[3] ? (action.move === 'Z' ? 10 : 0)
        : action.mark === stops[3] ? 12 : 0,
      legacy: ({ me }) => ({ hit: 23 + 3 * count(me, stops), shift: 1, mark: null, label: 'Last bus!' }),
    },
  },

  grab_driver: {
    role: 'Booking skirmisher', resource: 'Fare',
    line: 'At the pick-up point, next to the gantry!',
    plan: 'Start a booking with Pick-up or Priority Booking. Use Slip Road to build Fare and Drop-off to push your rival back.',
    counter: 'Dodge Pick-up to deny the booking. When you see Booked, guard against Drop-off.',
    Z: move('Ram for 13 on contact, gain 2 Fare and start a booking.', { hit: 13, gain: 2, mark: 'Booked' }),
    X: move('Hit 15 plus 2 per Fare spent. Spend all. A booking adds 4 damage and pushes your rival back.', ({ me }) =>
      ({ hit: 15 + 2 * me.charge, spend: me.charge, mark: null })),
    C: move('Hit 5 and block 12. Gain 2 Fare if booked.', ({ me }) =>
      ({ hit: 5, block: 12, gain: me.mark === 'Booked' ? 2 : 0 })),
    T: move('Hit 16, gain 2 Fare and start a booking. Expose your rival for 3.', { hit: 16, gain: 2, mark: 'Booked', expose: 3 }),
    B: {
      text: 'Always drive your private-hire car. A booking powers one Drop-off for 4 extra damage and a push.',
      passive: ({ me, move }, attack) => move === 'X' && me.mark === 'Booked'
        ? { ...attack, hit: attack.hit + 4, shift: 1, label: 'Trip complete' } : attack,
    },
  },

  barber: {
    role: 'Bleed specialist', resource: 'Precision',
    line: 'A little off the top?',
    plan: 'Build three cuts. Sustain the bleeding with Close Shave or spend the cuts for a strong finish.',
    counter: 'Guard against Close Shave to stop the burn. Expect Finishing Cut when three cuts show.',
    Z: move('Hit 13 and gain 1 Precision. Prepare 1 cut, up to 3. Add 2 burn.', ({ me }) =>
      ({ hit: 13, gain: 1, mark: add(me, cuts), burn: 2 })),
    X: move('Hit 15 plus 1 per Precision spent. Spend all. Add 2 burn per prepared cut and keep the cuts.',
      ({ me }) => ({ hit: 15 + me.charge, spend: me.charge, burn: 2 * count(me, cuts) })),
    C: move('Hit 6 and block 12. If the rival is burning, gain 3 Precision.', ({ foe }) =>
      ({ hit: 6, block: 12, gain: foe.burn > 0 ? 3 : 0 })),
    T: move('Hit 18. If your rival is below 35 life, hit 23 and pierce 8 block.', ({ foe }) =>
      foe.hp < 35 ? { hit: 23, pierce: 8 } : { hit: 18 }),
    B: move('Close every prepared cut. Hit 24 plus 3 per cut.', ({ me }) =>
      ({ hit: 24 + 3 * count(me, cuts), mark: null })),
  },

  florist: {
    role: 'Bouquet strategist', resource: 'Arrangements',
    line: 'One orchid for luck.',
    plan: 'Pick one of each flower. Show the bouquet for power before spending it for its individual effects.',
    counter: 'The third bloom signals a strong Full Display. Save Guard, then watch for the follow-up bouquet.',
    Z: move('Hit 14, gain 2 Arrangements and pick an orchid. Only one of each flower fits.', ({ me }) =>
      ({ hit: 14, gain: 2, mark: pick(me, 'Orchid') })),
    X: move('Hit 14 +1 per Arrangement. Use all. Orchid adds 4 damage, jasmine heals 4 and rose exposes for 4.',
      ({ me }) => {
        const bouquet = flowers(me);
        return { hit: 14 + me.charge + (bouquet.includes('Orchid') ? 4 : 0), spend: me.charge, mark: null,
          heal: bouquet.includes('Jasmine') ? 4 : 0, expose: bouquet.includes('Rose') ? 4 : 0 };
      }),
    C: move('Hit 8, heal 9, gain 1 Arrangement and pick jasmine.', ({ me }) =>
      ({ hit: 8, heal: 9, gain: 1, mark: pick(me, 'Jasmine') })),
    T: move('Hit 15, add 4 burn and pick a rose.', ({ me }) => ({ hit: 15, burn: 4, mark: pick(me, 'Rose') })),
    B: move('Hit 23 plus 3 per different flower. Keep your bouquet.', ({ me }) =>
      ({ hit: 23 + 3 * flowers(me).length })),
  },

  wildlife_rescuer: {
    role: 'Net trapper', resource: 'Patience',
    line: 'Slowly now. No sudden movements.',
    plan: 'Set a net. Collect it when your rival moves, or tighten it yourself with Field Gloves.',
    counter: 'Hold still to avoid the set net. Guard once it tightens to prevent new roots.',
    Z: move('Hit 14 and gain 2 Patience. Set a net. A step by your rival tightens it, even this round.',
      ({ me, theirStep }) => ({ hit: 14, gain: 2, mark: theirStep || me.mark === 'Tight net' ? 'Tight net' : 'Net set' })),
    X: move('Hit 15 plus 1 per Patience. Spend all and collect the net. A tight net adds 7 damage and roots.',
      ctx => ({ hit: 15 + ctx.me.charge + (trapped(ctx) ? 7 : 0), spend: ctx.me.charge, root: trapped(ctx), mark: null })),
    C: move('Block 14 and hit 4. Tighten a set net and gain 1 Patience.', ({ me }) =>
      ({ block: 14, hit: 4, gain: 1, ...(me.mark && { mark: 'Tight net' }) })),
    T: move('Hit 17 and pull closer by 1. Tighten a set net. Pierce 6 if already tight or they step into it.',
      ctx => ({ hit: 17, shift: -1, pierce: trapped(ctx) ? 6 : 0, ...(ctx.me.mark && { mark: 'Tight net' }) })),
    B: move('Hit 25 and collect the net. A tight net adds 6 damage. At far range it also drains 1 charge.',
      ctx => ({ hit: trapped(ctx) ? 31 : 25, drain: trapped(ctx) && ctx.range === 3 ? 1 : 0, mark: null })),
  },
};
