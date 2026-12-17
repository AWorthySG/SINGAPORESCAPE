import { NEIGHBOURHOOD_PROFESSIONS } from './neighbourhoodProfessions.js';
import { TOOL_BAR_XP, TOOL_LOGS, TOOL_TIERS } from './tooltiers.js';
import { resourceTier, spaceResources, spaceWorkshop } from './resourcelevels.js';

const FISHER_GATHERING_BONUS = 50;
export const FISHER_BLEED = { share: 0.01, secs: 8, stacks: 30 };
export const fisherGatheringRate = (classId) => classId === 'fisher' ? 1 + FISHER_GATHERING_BONUS / 100 : 1;

// Keep the class identities and weapon families together. The item and boss
// registries can both read these definitions without importing classes.js.
export const PROFESSIONS = [
  { id: 'hawker', name: 'Hawker', weapon: 'wok', style: 'melee', armour: 'leather', secondary: 'parang',
    weaponName: 'woks', icon: '🍳', desc: 'Build Heat with spatula taps, then spend it on a wok sweep that catches the crowd.' },
  { id: 'fisher', name: 'Fisher', weapon: 'casting_rod', style: 'ranged', armour: 'hide', secondary: 'crossbow',
    weaponName: 'combat rods', icon: '🎣',
    desc: `Fish and dive ${FISHER_GATHERING_BONUS}% faster. Cast at one foe to build Tension, then step back to strengthen Reel In. Pull regular enemies closer and apply a bleed that stacks up to ${FISHER_BLEED.stacks} times.` },
  { id: 'tailor', name: 'Tailor', weapon: 'thread_spool', style: 'magic', armour: 'robes', secondary: 'wand',
    weaponName: 'thread spools', icon: '🧵', desc: 'Lay Stitches on a foe, then pull the thread to open a seam in its armour.' },
  { id: 'delivery_rider', name: 'Delivery Rider', weapon: 'delivery_bag', style: 'melee', armour: 'leather', secondary: 'toya',
    weaponName: 'delivery bags', icon: '📦', desc: 'Ride an e-scooter at +85% movement speed. Swing your food delivery bag and build Momentum by moving between hits.' },
  { id: 'tuition_teacher', name: 'Tuition Teacher', weapon: 'workbook', style: 'magic', armour: 'robes', secondary: 'orb',
    weaponName: 'workbooks', icon: '📗', desc: 'Each spell is a school subject. Save one with Worked Example, then use Pop Quiz. Repeat the subject for extra damage or switch to combine two bonuses.' },
  // Keep the weapon key for existing saves, upgrades and loot tables.
  { id: 'civil_servant', name: 'Civil Servant', weapon: 'clipboard', style: 'melee', armour: 'plate', secondary: 'toya',
    weaponLabel: 'briefcase', weaponName: 'briefcases', icon: '💼', desc: 'Build Resolve by holding your ground under pressure, then swing a top-secret briefcase to close the case.' },
  { id: 'policeman', name: 'Policeman', weapon: 'patrol_baton', style: 'melee', armour: 'plate', secondary: 'toya',
    weaponName: 'patrol batons', icon: '🛡️', desc: 'Build Composure by landing baton strikes and blocking blows. Spend it to stun a target or break up a crowd.' },
  { id: 'ns_regular', name: 'NS Regular', weapon: 'service_carbine', style: 'ranged', armour: 'hide', secondary: 'crossbow',
    weaponName: 'service carbines', icon: '🎯', desc: 'Keep fire on one target to build Focus. Load rifle rounds for stronger shots, then spend Focus on precision fire or a three-shot burst.' },
  { id: 'unemployed', name: 'The Unemployed', weapon: 'folding_umbrella', style: 'melee', armour: 'leather', secondary: 'parang',
    weaponName: 'folding umbrellas', icon: '🌂', desc: 'Build Ingenuity with an improvised umbrella. Use it to crack armour, shelter from a hit, or sweep through nearby foes.' },
  { id: 'firefighter', name: 'Firefighter', weapon: 'rescue_hose', style: 'ranged', armour: 'hide', secondary: 'crossbow',
    weaponLabel: 'rescue hose', weaponName: 'rescue hoses', icon: '💦', desc: 'Build Pressure with jets from your hose, then spend it to sweep through crowds. Dive 25% faster.' },
  { id: 'staff_nurse', name: 'Staff Nurse', weapon: 'first_aid_kit', style: 'magic', armour: 'robes', secondary: 'orb',
    weaponLabel: 'first-aid kit', weaponName: 'first-aid kits', icon: '🩹', desc: 'Cast treatments from your first-aid kit. Build Readiness with bandage throws and spend it on attacks that help you recover life.' },
  { id: 'estate_technician', name: 'HDB Estate Technician', weapon: 'service_spanner', style: 'melee', armour: 'leather', secondary: 'toya',
    weaponName: 'service spanners', icon: '🔧', desc: 'Build Torque with steady spanner strikes. Spend it on hits that loosen armour and keep you guarded.' },
  { id: 'bus_captain', name: 'Bus Captain', weapon: 'steering_wheel', style: 'melee', armour: 'plate', secondary: 'toya',
    weaponName: 'steering wheels', icon: '🚌', desc: 'Drive a bus at +50% movement speed. Ram foes to build Control, make wide turns through groups and brake to guard against incoming blows.' },
  { id: 'barber', name: 'Barber', weapon: 'barber_shears', style: 'melee', armour: 'leather', secondary: 'kerambit',
    weaponName: 'barber shears', icon: '✂️', desc: 'Build Precision with quick snips. Spend it on close cuts that leave a wound or a flurry of finishing strikes.' },
  { id: 'florist', name: 'Florist', weapon: 'flower_basket', style: 'magic', armour: 'robes', secondary: 'wand',
    weaponName: 'flower baskets', icon: '💐', desc: 'Send petals and blossoms from a flower basket. Build Arrangements to spread spells across groups of foes.' },
  { id: 'wildlife_rescuer', name: 'Wildlife Rescuer', weapon: 'rescue_net', style: 'ranged', armour: 'hide', secondary: 'chakram',
    weaponName: 'rescue nets', icon: '🦋', desc: 'Keep casting a soft rescue net at one foe to build Patience. Spend it on a cast that briefly holds the target or catches nearby foes too.' },
  // Two gentle send-ups of the job clichés (the owner's ask): the jokes live in
  // the names and the wording, never in the numbers.
  { id: 'social_influencer', name: 'Social Influencer', weapon: 'selfie_stick', style: 'ranged', armour: 'hide', secondary: 'crossbow',
    weaponName: 'selfie sticks', icon: '🤳', starterNote: 'Phone at 4% battery.', desc: 'Fire ring-light flashes from a selfie stick to build Hype, then go viral and spread it to every foe nearby. Content first, questions later. Don’t forget to like and subscribe.' },
  { id: 'financial_advisor', name: 'Financial Advisor', weapon: 'calculator', style: 'magic', armour: 'robes', secondary: 'orb',
    weaponLabel: 'premium calculator', weaponName: 'premium calculators', icon: '🧮', starterNote: 'Comes with business cards (laminated).', desc: 'Cast pitches from a calculator and stay invested in one foe to build Interest. It compounds. Very. Slowly. Past performance does not guarantee future results.' },
  // Two more send-ups in the same spirit: the agent's urgency and the
  // manager's meetings. Again, the jokes stay in the words.
  { id: 'property_agent', name: 'Property Agent', weapon: 'open_house_sign', style: 'melee', armour: 'leather', secondary: 'toya',
    weaponLabel: 'open house signboard', weaponName: 'open house signboards', icon: '🪧', starterNote: 'An “Open House Sunday” sticker curls off one corner. It has been Sunday for three years.',
    desc: 'Swing an Open House signboard to build Urgency, then close the deal. At full Urgency the other buyers get hit too. Rare unit, won’t last, very near MRT.' },
  { id: 'middle_manager', name: 'Middle Manager', weapon: 'laser_pointer', style: 'magic', armour: 'robes', secondary: 'wand',
    weaponLabel: 'laser pointer', weaponName: 'laser pointers', icon: '🔴', starterNote: 'Battery included. Slides not.',
    desc: 'Point at problems with a laser pointer and assign action items to build up an Agenda, then spend it on Synergy. Takes the credit; delegates the rest. Let’s take this offline.' },
  // Two more send-ups in the same spirit: the founder's pitch and the trainer's
  // "one more rep". Again the jokes are in the words, not the numbers.
  { id: 'startup_founder', name: 'Startup Founder', weapon: 'laptop', style: 'ranged', armour: 'hide', secondary: 'chakram',
    weaponName: 'laptops', icon: '💻', starterNote: 'Stickers: 41. Customers: 0.', desc: 'Fire pitch-deck slides from a sticker-covered laptop to build Runway (always about 18 months), then spend it on growth that stays flat for ages and then goes straight up. Pre-revenue, post-hype.' },
  { id: 'personal_trainer', name: 'Personal Trainer', weapon: 'kettlebell', style: 'melee', armour: 'leather', secondary: 'toya',
    weaponName: 'kettlebells', icon: '🏋️', starterNote: 'One session: 120 coins. The ten-session package is much better value (it is 1,200 coins).', desc: 'Swing a heavy kettlebell to build Reps, then make the foe feel the burn. Protein shakes between sets, and never, ever skip leg day. One more rep. Okay, five more.' },
  ...NEIGHBOURHOOD_PROFESSIONS,
];

export const PROFESSION_BY_ID = Object.fromEntries(PROFESSIONS.map((p) => [p.id, p]));

const materials = {
  thread_spool: ['wool', 3], delivery_bag: ['wool', 4],
  workbook: ['reed_paper', 4], clipboard: ['reed_paper', 2], folding_umbrella: ['wool', 3],
  rescue_hose: ['wool', 4], first_aid_kit: ['wool', 3],
  steering_wheel: ['wool', 2], flower_basket: ['reed_paper', 3], rescue_net: ['wool', 4],
  selfie_stick: ['wool', 2], calculator: ['reed_paper', 3],
  open_house_sign: ['reed_paper', 2], laser_pointer: ['wool', 2],
  ...Object.fromEntries(NEIGHBOURHOOD_PROFESSIONS.map(({ weapon, material }) => [weapon, [material, 3]])),
  laptop: ['reed_paper', 2],   // the stickers (kettlebells are forged: smithing.js)
};
const PROFESSION_METALS = TOOL_TIERS.filter(({ craftOnly }) => !craftOnly);
export const PROFESSION_CRAFT = spaceWorkshop(PROFESSION_METALS.flatMap(({ metal, level }, i) =>
  Object.entries(materials).map(([type, [id, qty]]) => ({
    result: `${metal}_${type}`, level: resourceTier(level) + 3, xp: Math.round(TOOL_BAR_XP[i] * 1.6), upgrade: true,
    inputs: [{ id, qty }, { id: `${metal}_bar`, qty: 1 }],
  }))));

export const PROFESSION_FLETCH = spaceResources(PROFESSION_METALS.map(({ metal, level }, i) => ({
  result: `${metal}_casting_rod`, qty: 1, level: resourceTier(level) + 2, xp: Math.round(TOOL_BAR_XP[i] * 1.5),
  inputs: [[TOOL_LOGS[i], 2], [`${metal}_bar`, 1]], tool: 'knife', upgrade: true,
})));
