// Alternative C moves for the neighbourhood professions. Cooldowns are live
// game ticks, since these moves sit outside the original ability balance pass.
export const NEIGHBOURHOOD_TECHNIQUES = {
  kopitiam_barista: {
    name: 'Steady Pour', kind: 'buff', ticks: 7, buff: { reduce: 0.3 },
    strike: { dmgMul: 1.28, professionGain: 1 },
    desc: 'Brace the tray to take 30% less damage for seven ticks. Your next cast deals 1.28x base damage and builds an extra Tally.',
  },
  mrt_controller: {
    name: 'Platform Screen', kind: 'guard', guardTicks: 4, counter: 0.25,
    desc: 'Seal the platform doors for four ticks. Halve incoming damage and return 25% of each blow.',
  },
  queue_marshal: {
    name: 'Single File', kind: 'buff', ticks: 4, buff: { reduce: 0.1 },
    strike: { dmgMul: 1.28, sunder: 0.08 },
    desc: 'Set a stanchion line for eight ticks and take 10% less damage for four. Your next blow deals 1.28x base damage and makes its target take 8% more damage from you for six seconds.',
  },
  durian_seller: {
    name: 'Ripe and Ready', kind: 'buff', ticks: 7, buff: { lifesteal: 0.16 },
    strike: { dmgMul: 1.3, bleed: 0.04 },
    desc: 'Recover life equal to 16% of direct damage for seven ticks. Your next strike deals 1.3x base damage and leaves a thorn wound for four seconds.',
  },
  wedding_emcee: {
    name: 'Call and Response', kind: 'attack', dmgMul: 1.34, aoe: 1, professionSpend: 0.06, cd: 14,
    desc: 'Your next cast also hits foes within one tile of the target. The cast deals 1.34x base damage plus 6% more per Applause spent.',
  },
  carpark_attendant: {
    name: 'Wheel Clamp', kind: 'attack', dmgMul: 1.3, slowTicks: 3, professionGain: 1,
    desc: 'Your next shot deals 1.3x base damage, slows the target for three ticks, and builds an extra Coupon.',
  },
  karung_guni: {
    name: 'Spare Parts', kind: 'heal', healFrac: 0.16,
    strike: { dmgMul: 1.26, sunder: 0.06 }, cd: 14,
    desc: 'Restore 16% of your life. Your next hit deals 1.26x base damage and makes the foe take 6% more damage from you for six seconds.',
  },
  event_photographer: {
    name: 'Wide Angle', kind: 'buff', ticks: 5, buff: { dodge: 0.35 },
    strike: { dmgMul: 1.28, aoe: 1 },
    desc: 'Gain 35 percentage points of dodge for five ticks. Your next shot deals 1.28x base damage and hits foes within one tile of its target. Move sideways after Test Flash to spend the frame and widen the shot to two tiles if it can catch at least two other foes.',
  },
  bubble_tea_barista: {
    name: 'Ice Shake', kind: 'attack', dmgMul: 1.28, slowTicks: 3, professionGain: 1,
    desc: 'Your next splash of ice deals 1.28x base damage, slows the target for three ticks, and builds an extra Pearl.',
  },
  karaoke_host: {
    name: 'Soundproof Booth', kind: 'guard', guardTicks: 4, counter: 0.2,
    desc: 'Close the booth for four ticks. Halve incoming damage and return 20% of each blow.',
  },
};
