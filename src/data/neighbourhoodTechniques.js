// Alternative C moves for the neighbourhood professions. Cooldowns are live
// game ticks, since these moves sit outside the original ability balance pass.
export const NEIGHBOURHOOD_TECHNIQUES = {
  kopitiam_barista: {
    name: 'Steady Pour', kind: 'buff', ticks: 7, buff: { reduce: 0.3 },
    strike: { dmgMul: 1.28, professionGain: 1 },
    desc: 'Take 30% less damage from attacks for 4.2 seconds. Your next cast builds 1 extra Tally.',
  },
  mrt_controller: {
    name: 'Platform Screen', kind: 'guard', guardTicks: 4, counter: 0.25,
    desc: 'Halve incoming hits for 2.4 seconds. Counter for 25% of each hit’s damage before the guard reduction.',
  },
  queue_marshal: {
    name: 'Single File', kind: 'buff', ticks: 4, buff: { reduce: 0.1 },
    strike: { dmgMul: 1.28, sunder: 0.08 },
    desc: 'Set a stanchion line on open ground for 4.8 seconds. It slows regular foes that cross it. Take 10% less damage from attacks for 2.4 seconds. Your next hit breaks armour for 6 seconds, adding 8% to your follow-up damage before boss armour modifiers.',
  },
  durian_seller: {
    name: 'Ripe and Ready', kind: 'buff', ticks: 7, buff: { lifesteal: 0.16 },
    strike: { dmgMul: 1.3, bleed: 0.04 },
    desc: 'Heal for 16% of your hit damage for 4.2 seconds. Your next strike starts a 4-second bleed, adding 4% of that hit’s damage to each follow-up hit.',
  },
  wedding_emcee: {
    name: 'Call and Response', kind: 'attack', dmgMul: 1.34, aoe: 1, professionSpend: 0.06, cd: 14,
    desc: 'Your next cast deals 6% more damage per Applause spent and can also hit foes within 1 tile of the target.',
  },
  carpark_attendant: {
    name: 'Wheel Clamp', kind: 'attack', dmgMul: 1.3, slowTicks: 3, professionGain: 1,
    desc: 'Your next shot builds 1 extra Coupon and chills the target for 1.8 seconds, slowing it and weakening its hits.',
  },
  karung_guni: {
    name: 'Spare Parts', kind: 'heal', healFrac: 0.16,
    strike: { dmgMul: 1.26, sunder: 0.06 }, cd: 14,
    desc: 'Restore 16% of maximum life. Your next hit breaks armour for 6 seconds, adding 6% to your follow-up damage before boss armour modifiers.',
  },
  event_photographer: {
    name: 'Wide Angle', kind: 'buff', ticks: 5, buff: { dodge: 0.35 },
    strike: { dmgMul: 1.28, aoe: 1 },
    desc: 'Gain 35 percentage points of dodge chance for 3 seconds. Your next shot can hit foes within 1 tile of the target. Step 1–3 tiles sideways after framing that foe with Test Flash to widen the shot to 2 tiles if it can catch at least two other foes.',
  },
  bubble_tea_barista: {
    name: 'Ice Shake', kind: 'attack', dmgMul: 1.28, slowTicks: 3, professionGain: 1,
    desc: 'Your next cast builds 1 extra Pearl and chills the target for 1.8 seconds, slowing it and weakening its hits.',
  },
  karaoke_host: {
    name: 'Soundproof Booth', kind: 'guard', guardTicks: 4, counter: 0.2,
    desc: 'Halve incoming hits for 2.4 seconds. Counter for 20% of each hit’s damage before the guard reduction.',
  },
};
