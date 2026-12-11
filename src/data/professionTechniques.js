// Optional C techniques for the original island professions. Each competes
// with that profession's starter utility for the same place on the bar.
export const PROFESSION_TECHNIQUES = {
  hawker: {
    name: 'Wok Hei', kind: 'buff', ticks: 5, buff: { haste: 30 },
    strike: { dmgMul: 1.27, professionGain: 1 },
    desc: 'Turn up the flame to gain 30% attack speed for five ticks. Your next tap builds an extra Heat.',
  },
  fisher: {
    name: 'Give Line', kind: 'buff', ticks: 5, buff: { lifesteal: 0.12 },
    strike: { dmgMul: 1.27, slowTicks: 2 },
    desc: 'Ease off the drag. Recover life equal to 12% of direct damage for five ticks, and slow the target for two ticks on your next cast.',
  },
  tailor: {
    name: 'Mending Stitch', kind: 'buff', cd: 14, ticks: 5, buff: { mend: 0.025 },
    strike: { dmgMul: 1.26, professionGain: 1 },
    desc: 'Recover 2.5% of maximum life per tick while the mending lasts. Your next cast builds an extra Stitch.',
  },
  delivery_rider: {
    name: 'Express Lane', kind: 'buff', ticks: 6, buff: { haste: 40 },
    strike: { dmgMul: 1.27 },
    desc: 'Pick up the pace with 40% more attack speed for six ticks and a stronger next swing.',
  },
  tuition_teacher: {
    name: 'Red-Pen Corrections', kind: 'attack', dmgMul: 1.28, sunder: 0.08, professionGain: 1,
    desc: 'Your next cast marks a weak point. You deal 8% more damage to the target for six seconds, and the hit builds an extra Revision.',
  },
  civil_servant: {
    name: 'File a Report', kind: 'attack', dmgMul: 1.30, sunder: 0.08, professionGain: 2,
    desc: 'Your next briefcase hit builds two Resolve and exposes the target. You deal 8% more damage to it for six seconds.',
  },
  policeman: {
    name: 'Clear the Way', kind: 'attack', dmgMul: 1.25, aoe: 1, professionGain: 1,
    desc: 'Your next baton strike sweeps the target and foes within one tile. The main hit builds an extra Composure.',
  },
  ns_regular: {
    name: 'Mark the Target', kind: 'buff', ticks: 5, buff: { pierce: 12 },
    strike: { dmgMul: 1.30, professionGain: 1 },
    desc: 'Gain 12 armour pierce for five ticks. Your next shot builds an extra Focus.',
  },
  unemployed: {
    name: 'Patch Job', kind: 'heal', cd: 15, healFrac: 0.12,
    strike: { dmgMul: 1.26, professionGain: 1 },
    desc: 'A quick patch restores 12% of maximum life. Your next umbrella jab builds an extra Ingenuity.',
  },
  firefighter: {
    name: 'Cool the Hotspot', kind: 'attack', dmgMul: 1.30, slowTicks: 4, professionGain: 2,
    desc: 'Your next jet slows the target for four ticks and builds two extra Pressure for a follow-up.',
  },
  staff_nurse: {
    name: 'Triage Screen', kind: 'guard', cd: 14, guardTicks: 3,
    strike: { dmgMul: 1.26, professionGain: 1 },
    desc: 'Halve incoming blows for three ticks. Your next treatment builds an extra Readiness.',
  },
  estate_technician: {
    name: 'Preventive Maintenance', kind: 'buff', ticks: 6, buff: { thorns: 0.25 },
    strike: { dmgMul: 1.27, sunder: 0.05 },
    desc: 'Reflect 25% of each incoming blow for six ticks. Your next spanner strike makes you deal 5% more damage to the target for six seconds.',
  },
  bus_captain: {
    name: 'Door Chime', kind: 'attack', dmgMul: 1.35, stun: 1, professionGain: 1,
    desc: 'Your next steering-wheel strike briefly stuns the target and builds an extra Control.',
  },
  barber: {
    name: 'Detail Cut', kind: 'attack', dmgMul: 1.35, execute: 0.25, professionSpend: 0.045,
    desc: 'Your next cut spends Precision for 4.5% more strike damage per point, with a further 25% against a foe below 35% life.',
  },
  florist: {
    name: 'Thorn Arrangement', kind: 'buff', ticks: 6, buff: { thorns: 0.25 },
    strike: { dmgMul: 1.26, bleed: 0.06 },
    desc: 'Reflect 25% of each incoming blow for six ticks. Your next cast leaves a wound that bleeds 6% of the original hit on later hits for four seconds.',
  },
  wildlife_rescuer: {
    name: 'Rescue Line', kind: 'attack', dmgMul: 1.30, professionSpend: 0.05, professionPull: true,
    desc: 'Your next cast spends Patience for 5% more damage per point. Spend at least two to draw a regular foe one step closer along open ground.',
  },
  social_influencer: {
    name: 'Close-Up', kind: 'buff', ticks: 5, buff: { crit: 0.18 },
    strike: { dmgMul: 1.30, professionGain: 1 },
    desc: 'Gain 18 percentage points of critical hit chance for five ticks. Your next flash builds an extra Hype.',
  },
  financial_advisor: {
    name: 'Emergency Fund', kind: 'heal', cd: 15, healFrac: 0.12,
    strike: { dmgMul: 1.27, professionGain: 1 },
    desc: 'Cash in a reserve to restore 12% of maximum life. Your next cast builds an extra Interest for its target.',
  },
  property_agent: {
    name: 'Exclusive Listing', kind: 'attack', dmgMul: 1.27, guaranteed: true, sunder: 0.07,
    desc: 'Your next strike rolls high and exposes a single buyer. You deal 7% more damage to it for six seconds.',
  },
  middle_manager: {
    name: 'Forward the Agenda', kind: 'buff', ticks: 5, buff: { haste: 28 },
    strike: { dmgMul: 1.26, aoe: 1 },
    desc: 'Gain 28% cast speed for five ticks. Your next cast includes foes within one tile of the target.',
  },
  startup_founder: {
    name: 'Launch Window', kind: 'buff', ticks: 5, buff: { pierce: 9 },
    strike: { dmgMul: 1.26, guaranteed: true, crit: true, professionGain: 1 },
    desc: 'Gain nine armour pierce for five ticks. Your next pitch scores a critical hit and builds an extra Runway.',
  },
  personal_trainer: {
    name: 'Brace the Bar', kind: 'guard', cd: 13, guardTicks: 4, counter: 0.18,
    strike: { dmgMul: 1.27, professionGain: 1 },
    desc: 'Halve incoming blows for four ticks and return 18% of each blow. Your next swing builds an extra Rep.',
  },
};
