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
