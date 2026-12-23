import { extraStrikeBonus, extraStrikeText } from './perks.js';

// Class passives: every 100 levels of a class's fighting skill (Melee for the
// melee classes, Ranged, Magic or Agility for Dance) unlocks one of the class's
// own passive abilities. Each class has three, at levels 100, 200 and 300;
// after that they rank up in turn (Rank II at 400, 500 and 600, and so on).
// `mods` use the same keys as the perk tracks (perks.js) and
// stack once per rank.
export const CLASS_SKILL = { melee: 'attack', ranged: 'ranged', magic: 'magic', dance: 'agility' };

// Every class passive is a damage perk: more damage, crit chance, damage to
// bosses and champions, extra hits or splash onto another foe, flavoured by
// the class (defensive passives became offensive ones). They still stack per
// rank up to the perk caps (PERK_CAPS in perks.js).
export const CLASS_PASSIVES = {
  rogue: [
    { name: 'Shadow Strike', mods: { dmg: 0.04, crit: 0.02 } },
    { name: 'Venom Edge', mods: { dmg: 0.06 } },
    { name: 'Killer Instinct', mods: { crit: 0.05, boss: 0.05 } },
  ],
  swordsman: [
    { name: 'Blade Discipline', mods: { crit: 0.03, dmg: 0.03 } },
    { name: 'Counter-Cut', mods: { extra: 0.04, dmg: 0.02 } },
    { name: 'Hero\'s Resolve', mods: { dmg: 0.05, boss: 0.04 } },
  ],
  corsair: [
    { name: 'Sea Legs', mods: { dmg: 0.04, crit: 0.01 } },
    { name: 'Plunderer', mods: { dmg: 0.03, extra: 0.03 } },
    { name: 'Double Down', mods: { extra: 0.05, crit: 0.02 } },
  ],
  paladin: [
    { name: 'Holy Fury', mods: { dmg: 0.05 } },
    { name: 'Righteous Blows', mods: { dmg: 0.03, crit: 0.02 } },
    { name: 'Crusader', mods: { boss: 0.06, dmg: 0.03 } },
  ],
  knight: [
    { name: 'Plate Momentum', mods: { dmg: 0.05 } },
    { name: 'Lance Reach', mods: { dmg: 0.05, crit: 0.02 } },
    { name: 'Dragonslayer', mods: { boss: 0.08 } },
  ],
  berserker: [
    { name: 'Blood Rage', mods: { dmg: 0.06 } },
    { name: 'Unstoppable', mods: { dmg: 0.04, extra: 0.03 } },
    { name: 'Carnage', mods: { splash: 0.06, dmg: 0.02 } },
  ],
  juggernaut: [
    { name: 'Crushing Weight', mods: { dmg: 0.05 } },
    { name: 'Shockwave', mods: { splash: 0.06, dmg: 0.02 } },
    { name: 'Titan', mods: { dmg: 0.06, boss: 0.03 } },
  ],
  gladiator: [
    { name: 'Crowd Pleaser', mods: { dmg: 0.05, crit: 0.01 } },
    { name: 'Arena Veteran', mods: { crit: 0.03, dmg: 0.02 } },
    { name: 'Champion', mods: { splash: 0.06, boss: 0.04 } },
  ],
  lancer: [
    { name: 'Long Reach', mods: { crit: 0.04 } },
    { name: 'Skewer', mods: { dmg: 0.06 } },
    { name: 'Impaler', mods: { extra: 0.04, dmg: 0.04 } },
  ],
  brawler: [
    { name: 'Quick Paws', mods: { extra: 0.05 } },
    { name: 'Feral', mods: { crit: 0.04, dmg: 0.02 } },
    { name: 'Alpha', mods: { dmg: 0.06, boss: 0.02 } },
  ],
  samurai: [
    { name: 'Bushido', mods: { crit: 0.03, dmg: 0.03 } },
    { name: 'Focus', mods: { crit: 0.03, boss: 0.03 } },
    { name: 'Ronin\'s Edge', mods: { crit: 0.05, dmg: 0.03 } },
  ],
  halberdier: [
    { name: 'Polearm Mastery', mods: { splash: 0.05 } },
    { name: 'Sweeping Blade', mods: { dmg: 0.05 } },
    { name: 'Reaper', mods: { dmg: 0.05, splash: 0.04 } },
  ],
  monk: [
    { name: 'Iron Fists', mods: { dmg: 0.04, crit: 0.01 } },
    { name: 'Flowing Strikes', mods: { extra: 0.04, dmg: 0.02 } },
    { name: 'Inner Peace', mods: { dmg: 0.05, boss: 0.03 } },
  ],
  merchant: [
    { name: 'Heavy Purse', mods: { dmg: 0.05 } },
    { name: 'Investor', mods: { dmg: 0.04, crit: 0.01 } },
    { name: 'Tycoon', mods: { boss: 0.05, dmg: 0.03 } },
  ],
  archer: [
    { name: 'Eagle Eye', mods: { crit: 0.04 } },
    { name: 'Quiver Master', mods: { extra: 0.05, dmg: 0.02 } },
    { name: 'Rain of Arrows', mods: { splash: 0.06 } },
  ],
  ranger: [
    { name: 'Steady Aim', mods: { crit: 0.04 } },
    { name: 'Hunter\'s Mark', mods: { boss: 0.06, dmg: 0.03 } },
    { name: 'Far Shot', mods: { dmg: 0.06 } },
  ],
  sniper: [
    { name: 'Steady Hands', mods: { crit: 0.04 } },
    { name: 'Long Barrel', mods: { dmg: 0.06 } },
    { name: 'One Shot', mods: { boss: 0.06, crit: 0.03 } },
  ],
  pistoler: [
    { name: 'Trigger Happy', mods: { extra: 0.06 } },
    { name: 'Gunslinger', mods: { crit: 0.03, dmg: 0.03 } },
    { name: 'Ricochet', mods: { splash: 0.06 } },
  ],
  ninja: [
    { name: 'Shadow', mods: { crit: 0.03, dmg: 0.02 } },
    { name: 'Poisoned Stars', mods: { dmg: 0.06 } },
    { name: 'Blade Storm', mods: { extra: 0.05, crit: 0.03 } },
  ],
  wizard: [
    { name: 'Arcane Mind', mods: { crit: 0.03, dmg: 0.02 } },
    { name: 'Elementalist', mods: { dmg: 0.06 } },
    { name: 'Archmage', mods: { boss: 0.05, crit: 0.04 } },
  ],
  sorcerer: [
    { name: 'Dark Pact', mods: { dmg: 0.05 } },
    { name: 'Hexcraft', mods: { splash: 0.04, dmg: 0.03 } },
    { name: 'Void Lord', mods: { crit: 0.04, boss: 0.05 } },
  ],
  priest: [
    { name: 'Bright Mind', mods: { dmg: 0.03, crit: 0.02 } },
    { name: 'Radiance', mods: { splash: 0.04, dmg: 0.03 } },
    { name: 'Dawnbringer', mods: { boss: 0.05, crit: 0.03 } },
  ],
  zealot: [
    { name: 'Burning Zeal', mods: { dmg: 0.05 } },
    { name: 'Firebrand', mods: { dmg: 0.04, crit: 0.02 } },
    { name: 'Inferno', mods: { boss: 0.06, dmg: 0.03 } },
  ],
  dancer: [
    { name: 'Grace', mods: { crit: 0.03, dmg: 0.02 } },
    { name: 'Tempo', mods: { extra: 0.03, dmg: 0.03 } },
    { name: 'Showstopper', mods: { dmg: 0.05, splash: 0.04 } },
  ],
  // Singapore jobs keep the same three milestones. Each trades off damage
  // on every hit, single-target pressure and reach into a crowd differently.
  hawker: [
    { name: 'Lunch Rush', mods: { extra: 0.03, dmg: 0.02 } },
    { name: 'Even Heat', mods: { dmg: 0.06 } },
    { name: 'Full House', mods: { splash: 0.07, dmg: 0.03 } },
  ],
  fisher: [
    { name: 'Steady Line', mods: { dmg: 0.04, crit: 0.02 } },
    { name: 'Tight Drag', mods: { boss: 0.06, dmg: 0.01 } },
    { name: 'Prize Catch', mods: { crit: 0.03, dmg: 0.04 } },
  ],
  tailor: [
    { name: 'Backstitch', mods: { extra: 0.04, dmg: 0.02 } },
    { name: 'Exact Fit', mods: { crit: 0.04, dmg: 0.02 } },
    { name: 'Seam Ripper', mods: { dmg: 0.06, boss: 0.02 } },
  ],
  delivery_rider: [
    { name: 'Short Cut', mods: { dmg: 0.05 } },
    { name: 'Stacked Orders', mods: { extra: 0.05, dmg: 0.01 } },
    { name: 'Last Mile', mods: { dmg: 0.04, extra: 0.02, boss: 0.02 } },
  ],
  tuition_teacher: [
    { name: 'Clear Explanation', mods: { dmg: 0.05 } },
    { name: 'Practice Makes Perfect', mods: { extra: 0.04, crit: 0.02 } },
    { name: 'Group Tuition', mods: { splash: 0.06, dmg: 0.04 } },
  ],
  civil_servant: [
    { name: 'Due Diligence', mods: { dmg: 0.05 } },
    { name: 'Case Review', mods: { boss: 0.04, dmg: 0.03 } },
    { name: 'Public Duty', mods: { boss: 0.05, dmg: 0.04 } },
  ],
  policeman: [
    { name: 'On Patrol', mods: { dmg: 0.04, boss: 0.02 } },
    { name: 'Reinforcements', mods: { extra: 0.04, splash: 0.04 } },
    { name: 'Keep Order', mods: { dmg: 0.05, boss: 0.03 } },
  ],
  ns_regular: [
    { name: 'Double Tap', mods: { extra: 0.03, crit: 0.03 } },
    { name: 'Grouping Drill', mods: { dmg: 0.06 } },
    { name: 'Field Discipline', mods: { dmg: 0.03, boss: 0.03, extra: 0.02 } },
  ],
  unemployed: [
    { name: 'Make Do', mods: { dmg: 0.04, crit: 0.02 } },
    { name: 'Odd Jobs', mods: { crit: 0.03, extra: 0.02, dmg: 0.02 } },
    { name: 'Rain or Shine', mods: { splash: 0.05, dmg: 0.04 } },
  ],
  firefighter: [
    { name: 'Nozzle Control', mods: { dmg: 0.04, splash: 0.03 } },
    { name: 'Water Curtain', mods: { splash: 0.05, dmg: 0.03 } },
    { name: 'High-Rise Rescue', mods: { dmg: 0.05, boss: 0.04 } },
  ],
  staff_nurse: [
    { name: 'Ward Routine', mods: { dmg: 0.04, crit: 0.01 } },
    { name: 'Second Round', mods: { extra: 0.05, dmg: 0.01 } },
    { name: 'Night Shift', mods: { boss: 0.04, dmg: 0.04 } },
  ],
  estate_technician: [
    { name: 'Right Tool', mods: { boss: 0.04, dmg: 0.03 } },
    { name: 'Bolt Check', mods: { crit: 0.03, dmg: 0.03 } },
    { name: 'Lift Overhaul', mods: { dmg: 0.04, boss: 0.04 } },
  ],
  bus_captain: [
    { name: 'Smooth Ride', mods: { dmg: 0.06 } },
    { name: 'Peak Service', mods: { splash: 0.07, dmg: 0.02 } },
    { name: 'On Schedule', mods: { crit: 0.04, dmg: 0.03 } },
  ],
  grab_driver: [
    { name: 'Fast Match', mods: { extra: 0.03, crit: 0.02 } },
    { name: 'Rush Hour', mods: { splash: 0.05, dmg: 0.03 } },
    { name: 'Platinum Partner', mods: { boss: 0.05, crit: 0.03 } },
  ],
  barber: [
    { name: 'Sharp Edge', mods: { crit: 0.04, dmg: 0.02 } },
    { name: 'Quick Trim', mods: { extra: 0.04, dmg: 0.02 } },
    { name: 'Master Cut', mods: { dmg: 0.05, crit: 0.03 } },
  ],
  florist: [
    { name: 'Twin Blooms', mods: { dmg: 0.04, extra: 0.02 } },
    { name: 'Full Arrangement', mods: { splash: 0.06, dmg: 0.02 } },
    { name: 'Show Bouquet', mods: { dmg: 0.04, splash: 0.03, boss: 0.03 } },
  ],
  wildlife_rescuer: [
    { name: 'Quiet Approach', mods: { dmg: 0.05, crit: 0.01 } },
    { name: 'Ready Net', mods: { splash: 0.04, boss: 0.03, dmg: 0.02 } },
    { name: 'Calm Under Pressure', mods: { dmg: 0.04, boss: 0.04 } },
  ],
  social_influencer: [
    { name: 'Main Character Energy', mods: { crit: 0.04, dmg: 0.02 } },
    { name: 'Algorithm Boost', mods: { splash: 0.06, extra: 0.03 } },
    { name: 'Brand Deal', mods: { dmg: 0.06, boss: 0.03 } },
  ],
  financial_advisor: [
    { name: 'Totally Not a Pyramid', mods: { splash: 0.04, dmg: 0.03 } },
    { name: 'Blue-Chip Portfolio', mods: { dmg: 0.06 } },
    { name: 'Management Fee', mods: { boss: 0.05, dmg: 0.03 } },
  ],
  // Class passives stay damage perks (see above), so the MRT's "speed" is an
  // extra swing now and then rather than attack speed.
  property_agent: [
    { name: 'Below Valuation', mods: { dmg: 0.03, crit: 0.03 } },
    { name: 'Very Near MRT', flavour: 'A brisk 25-minute walk.', mods: { extra: 0.04, dmg: 0.03 } },
    { name: 'Penthouse Commission', mods: { boss: 0.05, crit: 0.02, dmg: 0.01 } },
  ],
  middle_manager: [
    { name: 'Delegation', mods: { extra: 0.04, dmg: 0.02 } },
    { name: 'Matrix Reporting', mods: { splash: 0.05, extra: 0.03 } },
    { name: 'Performance Review', mods: { dmg: 0.05, boss: 0.03 } },
  ],
  startup_founder: [
    { name: 'Pre-Revenue', mods: { dmg: 0.04, boss: 0.02 } },
    { name: 'Stealth Mode', mods: { crit: 0.04, extra: 0.02 } },
    { name: 'Burn Rate', mods: { dmg: 0.04, splash: 0.03, boss: 0.03 } },
  ],
  personal_trainer: [
    // `hurt`: up to that much more damage the more of your life is gone (game.js _offensiveMods).
    { name: 'No Pain, No Gain', mods: { dmg: 0.03, hurt: 0.08 } },
    { name: 'Rest Day (Never)', mods: { dmg: 0.04, extra: 0.03 } },
    { name: 'Personal Best', mods: { dmg: 0.05, boss: 0.04 } },
  ],
  kopitiam_barista: [
    { name: 'Dark Roast', mods: { dmg: 0.06 } },
    { name: 'Perfect Pull', mods: { dmg: 0.04, crit: 0.02 } },
    { name: 'Breakfast Crowd', mods: { splash: 0.07, dmg: 0.02 } },
  ],
  mrt_controller: [
    { name: 'Short Headway', mods: { extra: 0.03, dmg: 0.03 } },
    { name: 'Interchange Traffic', mods: { splash: 0.05, dmg: 0.03 } },
    { name: 'Express Service', mods: { boss: 0.04, extra: 0.02, dmg: 0.02 } },
  ],
  queue_marshal: [
    { name: 'Number Check', mods: { dmg: 0.04, crit: 0.01 } },
    { name: 'Overflow Lane', mods: { splash: 0.05, dmg: 0.03 } },
    { name: 'Priority Access', mods: { boss: 0.05, crit: 0.02, dmg: 0.02 } },
  ],
  durian_seller: [
    { name: 'Shell Test', mods: { crit: 0.03, dmg: 0.03 } },
    { name: 'Thick Flesh', mods: { dmg: 0.06 } },
    { name: 'King of Fruits', mods: { dmg: 0.06, boss: 0.02 } },
  ],
  wedding_emcee: [
    { name: 'Table Hopping', mods: { splash: 0.05, dmg: 0.03 } },
    { name: 'Second Toast', mods: { extra: 0.03, crit: 0.03 } },
    { name: 'Grand March-In', mods: { dmg: 0.05, splash: 0.03, boss: 0.02 } },
  ],
  carpark_attendant: [
    { name: 'Patrol Route', mods: { dmg: 0.05 } },
    { name: 'Repeat Offender', mods: { extra: 0.03, boss: 0.02, dmg: 0.02 } },
    { name: 'Heavy Vehicle Levy', mods: { boss: 0.05, dmg: 0.04 } },
  ],
  karung_guni: [
    { name: 'Honk Honk', mods: { splash: 0.03, dmg: 0.03 } },
    { name: 'Second Life', mods: { extra: 0.04, dmg: 0.02 } },
    { name: 'Block Collection', mods: { dmg: 0.05, splash: 0.04 } },
  ],
  event_photographer: [
    { name: 'Sharp Focus', mods: { crit: 0.04, dmg: 0.01 } },
    { name: 'Double Exposure', mods: { dmg: 0.04, extra: 0.02 } },
    { name: 'Group Portrait', mods: { splash: 0.04, dmg: 0.03, crit: 0.02 } },
  ],
  bubble_tea_barista: [
    { name: 'Double Toppings', mods: { extra: 0.03, dmg: 0.03 } },
    { name: 'Popping Boba', mods: { crit: 0.04, splash: 0.04 } },
    { name: 'Upsize', mods: { dmg: 0.06, extra: 0.02 } },
  ],
  karaoke_host: [
    { name: 'Backing Vocals', mods: { extra: 0.05 } },
    { name: 'Stage Presence', mods: { dmg: 0.03, boss: 0.03 } },
    { name: 'Repeat Chorus', mods: { dmg: 0.05, extra: 0.02, boss: 0.02 } },
  ],
};

const percentNumber = (amount) => Number((amount * 100).toFixed(2));
const descriptions = {
  dmg: (n) => `+${n}% damage`,
  crit: (n) => `+${n} percentage ${n === 1 ? 'point' : 'points'} of critical hit chance`,
  boss: (n) => `+${n}% damage against bosses and champions`,
  extra: (n, style) => extraStrikeText(extraStrikeBonus(0, n), style),
  splash: (n) => `${n}% chance to deal 60% of the last hit’s damage to another nearby foe`,
  hurt: (n) => `Up to ${n}% more damage as your life falls`,
};

export function classPassiveText(passive, style) {
  const rank = passive.rank || 1;
  return Object.entries(passive.mods).map(([stat, amount]) => `${descriptions[stat](percentNumber(amount * rank), style)}.`)
    .concat(passive.flavour || []).join(' ');
}

for (const list of Object.values(CLASS_PASSIVES)) {
  for (const passive of list) passive.desc = classPassiveText(passive);
}

/** The class's passives with their rank at this skill level (0 = still locked)
 *  and the level each one unlocks at. */
export function classPassives(classId, level) {
  const list = CLASS_PASSIVES[classId] || [];
  const unlocked = Math.floor((level || 0) / 100);
  return list.map((p, i) => ({ ...p, unlockAt: (i + 1) * 100, rank: unlocked > i ? Math.floor((unlocked - 1 - i) / list.length) + 1 : 0 }));
}

/** All the class passives' mods summed at this level. */
export function classPassiveMods(classId, level) {
  const out = {};
  for (const p of classPassives(classId, level)) {
    if (!p.rank) continue;
    for (const [k, v] of Object.entries(p.mods)) out[k] = (out[k] || 0) + v * p.rank;
  }
  return out;
}
