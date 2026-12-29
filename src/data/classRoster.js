// Lightweight shared class identities. The 3D practice district needs the
// same weapons and descriptions without initialising gear or saved inventory.
import { PROFESSIONS, PROFESSION_BY_ID } from './professions.js';

export const CLASSES = [
  // Melee
  { id: 'rogue', name: 'Rogue', weapon: 'dagger', style: 'melee', desc: 'Use two daggers for a hit from each hand. Save Backstab or Assassinate for enemies below 35% life to deal double damage.' },
  { id: 'swordsman', name: 'Swordsman', weapon: 'sword', style: 'melee', desc: 'Use Battle Focus before attacking. Time Parry just before a heavy blow to halve the damage and reflect part of it.' },
  { id: 'corsair', name: 'Corsair', weapon: 'scimitar', style: 'melee', desc: 'Wield a scimitar in each hand. Use Sea Legs to speed up your attacks and Swig of Grog to recover life.' },
  { id: 'paladin', name: 'Paladin', weapon: 'mace', style: 'melee', desc: 'Restore life by striking with your mace. Use Holy Aura before Smite for more healing, or Lay on Hands for an immediate heal.' },
  { id: 'knight', name: 'Knight', weapon: 'longsword', style: 'melee', desc: 'Attack from 3 tiles with a longsword. Use Shield Wall to stun a foe and reduce incoming damage. Follow Dragonbane with more hits while its armour is broken.' },
  { id: 'berserker', name: 'Berserker', weapon: 'battleaxe', style: 'melee', desc: 'Make enemies bleed with Great Cleave, then use Berserk Rage to attack faster. Each follow-up hit triggers the bleed.' },
  { id: 'juggernaut', name: 'Juggernaut', weapon: 'warhammer', style: 'melee', desc: 'Use your warhammer to stun a group’s main attacker. Use Iron Skin when surrounded to reduce damage and reflect hits.' },
  { id: 'gladiator', name: 'Gladiator', weapon: '2h_sword', style: 'melee', desc: 'Sweep a group with a two-handed sword. Use Crowd’s Roar to boost damage and Victory Rush to restore life.' },
  { id: 'lancer', name: 'Lancer', weapon: 'spear', style: 'melee', desc: 'Thrust from 4 tiles away with a spear. Start with Impale, then strike the same enemy again to trigger the bleed.' },
  { id: 'brawler', name: 'Brawler', weapon: 'claws', style: 'melee', desc: 'Keep hitting one enemy with your claws to build Open Wounds. Use Adrenaline Rush to attack faster and Rend for two critical hits.' },
  { id: 'samurai', name: 'Samurai', weapon: 'katana', style: 'melee', desc: 'Catch a blow with Scabbard Check, then answer with a stronger Iaijutsu that pierces armour.' },
  { id: 'halberdier', name: 'Halberdier', weapon: 'halberd', style: 'melee', desc: 'Sweep through enemies from 3 tiles away. Use Hold the Line when a group closes in to stun one foe and reflect incoming damage.' },
  // Added after the boss signature weapons were dealt (see LATE_CLASSES in bossWeapons.js).
  { id: 'monk', name: 'Monk', weapon: 'knuckles', style: 'melee', desc: 'Punch with both hands to build Chi. Each point adds 3% damage. Reach 10 Chi to restore 5% of your maximum life and keep 5 Chi.' },
  { id: 'merchant', name: 'Merchant', weapon: 'cane', style: 'ranged', desc: 'Spend coins to attack or summon A-Worthlings. Use Hire Bodyguards first, then Pay Them Off to boost your whole crew.' },
  // Ranged
  { id: 'archer', name: 'Archer', weapon: 'shortbow', style: 'ranged', desc: 'Fire volleys with a shortbow. Each volley sends an extra arrow at up to two nearby foes. Use Eagle Eye to fire faster.' },
  { id: 'ranger', name: 'Ranger', weapon: 'longbow', style: 'ranged', desc: 'Line up enemies so longbow shots pierce the foes behind your target. Use Steady Aim, then Focused Draw just before you fire.' },
  { id: 'pistoler', name: 'Pistoler', weapon: 'pistol', style: 'ranged', desc: 'Fire both pistols from one stack of pistol rounds. Use Fan the Hammer for rapid fire and Dive Roll to dodge while shooting.' },
  { id: 'sniper', name: 'Sniper', weapon: 'rifle', style: 'ranged', desc: 'Line up enemies behind your target and use Hold Your Breath before firing. Load rifle rounds for extra damage at long range.' },
  { id: 'ninja', name: 'Ninja', weapon: 'shuriken', style: 'ranged', desc: 'Hurl two ricocheting shuriken, mirror your strikes with a shadow and vanish into explosive smoke. No ammo or shields.' },
  // Magic
  { id: 'wizard', name: 'Wizard', weapon: 'staff', style: 'magic', desc: 'Burst a rune under up to four foes at once and stun your target with Meteor. Elemental staves supply their own runes.' },
  { id: 'sorcerer', name: 'Sorcerer', weapon: 'wand', style: 'magic', desc: 'Hex a foe to draw more life with Soul Siphon. Defeat it or cast Chaos Storm to spread the curse.' },
  // Added after the boss signature weapons were dealt (see LATE_CLASSES in bossWeapons.js).
  { id: 'priest', name: 'Priest', weapon: 'orb', style: 'magic', desc: 'Heal as you cast. Use Uplift to strengthen blessings, then aim Judgement at an undead foe, spirit or demon for extra damage.' },
  { id: 'zealot', name: 'Zealot', weapon: 'censer', style: 'magic', desc: 'Ignite an enemy and keep hitting it to trigger holy fire. Spend life on Burning Oath for faster, stronger spells and use Rekindle to heal.' },
  // Dance
  { id: 'dancer', name: 'Dancer', weapon: 'whip', style: 'dance', desc: 'Lash foes from 3 tiles away. Fill your Rhythm bar with Tempo, then use Chain Crack to hit and stun several enemies.' },
  ...PROFESSIONS,
];

export const CLASS_BY_ID = Object.fromEntries(CLASSES.map((c) => [c.id, c]));

// A job can fight in melee without wearing a knight's helmet. Share the
// distinction with the world model, the portrait and the loading sprite.
export function classHeadwear(id) {
  if (Object.hasOwn(PROFESSION_BY_ID, id)) return 'work';
  return CLASS_BY_ID[id]?.style === 'melee' ? 'plate' : 'standard';
}

// Match the two body facings, menu portraits and the driver in a vehicle.
// Offline packages continue to use the unversioned file as their lookup key.
export function classArtRevision(id) {
  const hat = classHeadwear(id);
  if (hat === 'work') return 'job-headwear';
  if (hat === 'plate') return 'plated-helm';
  return id === 'dancer' ? 'long-hair' : null;
}

export function classPortrait(id) {
  return 'creatures/hero/' + id + '.webp?v=' + (classArtRevision(id) || 'baby-aworthling');
}

// Lead each shelf with a familiar role and a local job. Leave the canonical
// order alone for saved characters, rewards, hotkeys and random selections.
const featured = ['swordsman', 'hawker', 'archer', 'fisher', 'wizard', 'tuition_teacher'];
export function classShelf(classes) {
  const first = featured.map(id => classes.find(c => c.id === id)).filter(Boolean);
  return [...first, ...classes.filter(c => !first.includes(c))];
}

// One complete, playable tip for small screens. The full signature, numbers
// and exceptions remain in the class book and the perk list.
export const CLASS_TIPS = {
  rogue: 'Equip a dagger in each hand to hit twice.',
  swordsman: 'Use Parry to halve incoming damage and strike back.',
  corsair: 'Use Sea Legs to swing your scimitars faster.',
  paladin: 'Use Holy Aura before Smite to recover more life.',
  knight: 'Shield Wall stuns a foe and softens incoming hits.',
  berserker: 'Use Great Cleave to make nearby enemies bleed.',
  juggernaut: 'Turn on Iron Skin to reflect hits when surrounded.',
  gladiator: 'Swing your two-handed sword through a group.',
  lancer: 'Use Impale, then hit the same foe to make it bleed.',
  brawler: 'Stay on one foe to build up Open Wounds.',
  samurai: 'Block with Scabbard Check, then strike with Iaijutsu.',
  halberdier: 'Use Hold the Line when enemies get too close.',
  monk: 'Keep punching to build Chi and recover life.',
  merchant: 'Hire Bodyguards brings allies into the fight.',
  archer: 'Aim at a group so your extra arrows hit nearby foes.',
  ranger: 'Line up foes so your longbow shot goes through them.',
  pistoler: 'Wield two pistols to fire twice with each attack.',
  sniper: 'Use Hold Your Breath before a long shot.',
  ninja: 'Cast Shadow Clone before Thousand Blades.',
  wizard: 'Use Meteor to stun your main target.',
  sorcerer: 'Hex a foe to draw more life with Soul Siphon.',
  priest: 'Cast an attacking spell to heal yourself as you hit.',
  zealot: 'Hit the same foe again to trigger holy fire.',
  dancer: 'Use Tempo to build Rhythm for harder whip strikes.',
  hawker: 'Build Heat with Spatula Tap, then use Wok Sweep.',
  fisher: 'Step back before Reel In for a stronger pull.',
  tailor: 'Use Unpick Seam, then Double Lining to heal.',
  delivery_rider: 'Ride between hits to build Momentum.',
  tuition_teacher: 'Save a subject with Worked Example before Pop Quiz.',
  civil_servant: 'Use Log Case, then block with Service Counter.',
  policeman: 'Use Apprehend as a foe winds up a heavy attack.',
  ns_regular: 'Stand still after Sighting Shot to steady your aim.',
  unemployed: 'Catch rain with Take Shelter to fuel your next move.',
  firefighter: 'Chill a foe, then spread it with Sweep the Line.',
  staff_nurse: 'First Aid stores spare healing for when life runs low.',
  estate_technician: 'Use Loosen Fittings to break a foe’s armour.',
  bus_captain: 'Use Brake Check to add a stop, then U-turn to stun.',
  barber: 'Stack cuts with Quick Snip before Finishing Cut.',
  florist: 'Collect all three flowers for a stronger Full Display.',
  wildlife_rescuer: 'Let the foe move to tighten your net after Net Cast.',
  social_influencer: 'Build Hype with Ring Light Flash to win viewers.',
  financial_advisor: 'Keep hitting one foe to build Interest.',
  property_agent: 'Stay near your Rare Unit to build Urgency faster.',
  middle_manager: 'Build Agenda, then use Synergy to start a meeting.',
  startup_founder: 'Save your Runway for Hockey-Stick Growth.',
  personal_trainer: 'Build Reps, then use Feel the Burn to earn a rest.',
  grab_driver: 'Use Pick-up and Drop-off on the same foe.',
  kopitiam_barista: 'Use Kopi Pull to prepare a Whole Table Order.',
  mrt_controller: 'Set a red signal, then use Stand Clear to stun.',
  queue_marshal: 'Stay close to your barrier to build Order faster.',
  durian_seller: 'Save Ripeness to stun foes with Closing-Time Crate.',
  wedding_emcee: 'Land three different skills to speed up your attacks.',
  carpark_attendant: 'Wait for your ticket to expire before Overtime Charge.',
  karung_guni: 'Collect scrap and use Spare Parts to heal.',
  event_photographer: 'Step sideways after Test Flash for a stronger shot.',
  bubble_tea_barista: 'Choose Less Ice to heal or Ice Shake to guard.',
  karaoke_host: 'Start with Song Select, then strike on the beat.',
};

// What a newcomer can compare at a glance. Keep the named move and its
// timing in the selected preview so a player can learn one class at a time.
export const CLASS_PLAY = {
  rogue: 'Strike twice with a pair of daggers.',
  swordsman: 'Turn a well-timed block into a counterattack.',
  corsair: 'Fight with quick bursts of scimitar strikes.',
  paladin: 'Heal while fighting at close range.',
  knight: 'Stun the enemy behind a raised shield.',
  berserker: 'Make a whole group bleed with one swing.',
  juggernaut: 'Reflect damage back at attackers.',
  gladiator: 'Sweep through groups with a heavy sword.',
  lancer: 'Follow a spear thrust with a second hit.',
  brawler: 'Wear down one opponent with repeated blows.',
  samurai: 'Block a blow, then draw your blade.',
  halberdier: 'Keep a crowd at the end of your polearm.',
  monk: 'Recover life as you build up Chi.',
  merchant: 'Hire bodyguards to fight alongside you.',
  archer: 'Scatter arrows across a group.',
  ranger: 'Shoot through a line of enemies.',
  pistoler: 'Fire a pistol from each hand.',
  sniper: 'Take careful shots from a distance.',
  ninja: 'Attack alongside your shadow.',
  wizard: 'Stun an enemy with a falling meteor.',
  sorcerer: 'Curse enemies and drain their life.',
  priest: 'Recover life with each spell that hits.',
  zealot: 'Build holy fire with repeated hits.',
  dancer: 'Find a rhythm and hit harder with a whip.',
  hawker: 'Heat up your wok for a sweeping attack.',
  fisher: 'Hook an enemy and reel it closer.',
  tailor: 'Unpick a seam and stitch up your wounds.',
  delivery_rider: 'Keep moving between attacks.',
  tuition_teacher: 'Set up a lesson, then spring a quiz.',
  civil_servant: 'Log a case and counter the next blow.',
  policeman: 'Catch a foe in the middle of a big swing.',
  ns_regular: 'Hold your ground to steady your shots.',
  unemployed: 'Save up rainwater to power your skills.',
  firefighter: 'Spray a group to spread the chill.',
  staff_nurse: 'Store spare healing for a close call.',
  estate_technician: 'Break through tough armour.',
  bus_captain: 'Stun enemies as you turn the bus around.',
  barber: 'Finish a series of quick cuts.',
  florist: 'Collect three flowers for a stronger attack.',
  wildlife_rescuer: 'Trap a moving target in a net.',
  social_influencer: 'Draw a bigger crowd as you fight.',
  financial_advisor: 'Earn interest by sticking to one target.',
  property_agent: 'Fight near your listing to build urgency.',
  middle_manager: 'Set an agenda and call a meeting.',
  startup_founder: 'Save up for a burst of growth.',
  personal_trainer: 'Build up reps between rests.',
  grab_driver: 'Pick up and drop off the same enemy.',
  kopitiam_barista: 'Brew kopi for a whole table at once.',
  mrt_controller: 'Stop enemies with a red signal.',
  queue_marshal: 'Hold your position beside a barrier.',
  durian_seller: 'Let your fruit ripen before the big hit.',
  wedding_emcee: 'Mix three moves to attack faster.',
  carpark_attendant: 'Let a parking ticket run into overtime.',
  karung_guni: 'Turn scrap into healing.',
  event_photographer: 'Move sideways to line up the next shot.',
  bubble_tea_barista: 'Choose a drink to heal or guard.',
  karaoke_host: 'Time each strike to the beat.',
};
