// Optional C techniques for the original island professions. Each competes
// with that profession's starter utility for the same place on the bar.
export const PROFESSION_TECHNIQUES = {
  hawker: {
    name: 'Wok Hei', kind: 'buff', ticks: 5, buff: { haste: 30 },
    strike: { dmgMul: 1.27, professionGain: 1 },
    desc: 'Gain 30% attack speed for 3 seconds. Your next strike builds 1 extra Heat.',
  },
  fisher: {
    name: 'Give Line', kind: 'buff', ticks: 5, buff: { lifesteal: 0.12 },
    strike: { dmgMul: 1.27, slowTicks: 2 },
    desc: 'Heal for 12% of your hit damage for 3 seconds. Your next shot chills the target for 1.2 seconds, slowing it and weakening its hits.',
  },
  tailor: {
    name: 'Mending Stitch', kind: 'buff', cd: 14, ticks: 5, buff: { mend: 0.025 },
    strike: { dmgMul: 1.26, professionGain: 1 },
    desc: 'Restore 2.5% of maximum life every 0.6 seconds for 3 seconds. Your next cast builds 1 extra Stitch.',
  },
  delivery_rider: {
    name: 'Express Lane', kind: 'buff', ticks: 6, buff: { haste: 40 },
    strike: { dmgMul: 1.27 },
    desc: 'Gain 40% attack speed for 3.6 seconds and empower your next strike.',
  },
  tuition_teacher: {
    name: 'Red-Pen Corrections', kind: 'attack', dmgMul: 1.28, sunder: 0.08, professionGain: 1,
    desc: 'Your next cast builds 1 extra Revision and breaks armour for 6 seconds. Your follow-up hits deal 8% more damage, adjusted for boss armour.',
  },
  civil_servant: {
    name: 'File a Report', kind: 'attack', dmgMul: 1.30, sunder: 0.08, professionGain: 2,
    desc: 'Your next hit builds 2 Resolve and breaks armour for 6 seconds. Your follow-up hits deal 8% more damage, adjusted for boss armour.',
  },
  policeman: {
    name: 'Clear the Way', kind: 'attack', dmgMul: 1.25, aoe: 1, professionGain: 1,
    desc: 'Your next strike can also hit foes within 1 tile of the target. The main hit builds 1 extra Composure.',
  },
  ns_regular: {
    name: 'Mark the Target', kind: 'buff', ticks: 5, buff: { pierce: 12 },
    strike: { dmgMul: 1.30, professionGain: 1 },
    desc: 'Gain 12 armour pierce for 3 seconds. Your next shot builds 1 extra Focus.',
  },
  unemployed: {
    name: 'Patch Job', kind: 'heal', cd: 15, healFrac: 0.12,
    strike: { dmgMul: 1.26, professionGain: 1 },
    desc: 'Restore 12% of maximum life. Your next strike builds 1 extra Ingenuity.',
  },
  firefighter: {
    name: 'Cool the Hotspot', kind: 'attack', dmgMul: 1.30, slowTicks: 4, professionGain: 2,
    desc: 'Your next shot builds 2 extra Pressure and chills the target for 2.4 seconds, slowing it and weakening its hits.',
  },
  staff_nurse: {
    name: 'Triage Screen', kind: 'guard', cd: 14, guardTicks: 3,
    strike: { dmgMul: 1.26, professionGain: 1 },
    desc: 'Halve incoming hits for 1.8 seconds. Your next cast builds 1 extra Readiness.',
  },
  estate_technician: {
    name: 'Preventive Maintenance', kind: 'buff', ticks: 6, buff: { thorns: 0.25 },
    strike: { dmgMul: 1.27, sunder: 0.05 },
    desc: 'Reflect 25% of incoming hit damage for 3.6 seconds. Your next strike breaks armour for 6 seconds, adding 5% to your follow-up damage before boss armour modifiers.',
  },
  bus_captain: {
    name: 'Door Chime', kind: 'attack', dmgMul: 1.35, stun: 1, professionGain: 1,
    desc: 'Your next strike staggers the target for 1.2 seconds and builds 1 extra Control.',
  },
  barber: {
    name: 'Detail Cut', kind: 'attack', dmgMul: 1.35, execute: 0.25, professionSpend: 0.045,
    desc: 'Your next cut spends Precision for 4.5% more damage per point. It deals a further 25% damage if the foe is below 35% life.',
  },
  florist: {
    name: 'Thorn Arrangement', kind: 'buff', ticks: 6, buff: { thorns: 0.25 },
    strike: { dmgMul: 1.26, bleed: 0.06 },
    desc: 'Reflect 25% of incoming hit damage for 3.6 seconds. Your next cast starts a 4-second bleed, adding 6% of that hit’s damage to each follow-up hit.',
  },
  wildlife_rescuer: {
    name: 'Rescue Line', kind: 'attack', dmgMul: 1.30, professionSpend: 0.05, professionPull: true,
    desc: 'Your next shot spends Patience for 5% more damage per point. Spend at least 2 to pull a regular foe one step closer if the path is clear.',
  },
  social_influencer: {
    name: 'Close-Up', kind: 'buff', ticks: 5, buff: { crit: 0.18 },
    strike: { dmgMul: 1.30, professionGain: 1 },
    desc: 'Gain 18 percentage points of critical hit chance for 3 seconds. Your next shot builds 1 extra Hype.',
  },
  financial_advisor: {
    name: 'Emergency Fund', kind: 'heal', cd: 15, healFrac: 0.12,
    strike: { dmgMul: 1.27, professionGain: 1 },
    desc: 'Restore 12% of maximum life. Your next cast builds 1 extra Interest in its target.',
  },
  property_agent: {
    name: 'Exclusive Listing', kind: 'attack', dmgMul: 1.27, guaranteed: true, sunder: 0.07,
    desc: 'Your next strike rolls high and breaks armour for 6 seconds. Your follow-up hits deal 7% more damage, adjusted for boss armour.',
  },
  middle_manager: {
    name: 'Forward the Agenda', kind: 'buff', ticks: 5, buff: { haste: 28 },
    strike: { dmgMul: 1.26, aoe: 1 },
    desc: 'Gain 28% cast speed for 3 seconds. Your next cast can also hit foes within 1 tile of the target.',
  },
  startup_founder: {
    name: 'Launch Window', kind: 'buff', ticks: 5, buff: { pierce: 9 },
    strike: { dmgMul: 1.26, guaranteed: true, crit: true, professionGain: 1 },
    desc: 'Gain 9 armour pierce for 3 seconds. Your next shot rolls high, scores a critical hit and builds 1 extra Runway.',
  },
  personal_trainer: {
    name: 'Brace the Bar', kind: 'guard', cd: 13, guardTicks: 4, counter: 0.18,
    strike: { dmgMul: 1.27, professionGain: 1 },
    desc: 'Halve incoming hits for 2.4 seconds and counter for 18% of their damage before the guard reduction. Your next strike builds 1 extra Rep.',
  },
};
