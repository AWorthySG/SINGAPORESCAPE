// Job classes: one per weapon type. A character picks a class at the start (it
// is permanent) and can only wield weapons of that class's type. Armour,
// tools and everything else stay open to every class.
import { ARMOUR_SLOTS, ITEMS, FREE_HAND_TYPES } from './items.js';
import { equipmentPower, workshopEquivalent } from './dropEquipment.js';
import { PROFESSIONS, fisherGatheringRate } from './professions.js';
import { attrForMode } from '../game/attributes.js';

export const CLASSES = [
  // Melee
  { id: 'rogue', name: 'Rogue', weapon: 'dagger', style: 'melee', desc: 'Use two daggers for a hit from each hand. Save Backstab or Assassinate for enemies below 35% life to deal double damage.' },
  { id: 'swordsman', name: 'Swordsman', weapon: 'sword', style: 'melee', desc: 'Use Battle Focus before attacking. Time Parry just before a heavy blow to halve the damage and reflect part of it.' },
  { id: 'corsair', name: 'Corsair', weapon: 'scimitar', style: 'melee', desc: 'Pair two scimitars or two heavy parangs. Use Sea Legs to speed up your attacks and Swig of Grog to recover life.' },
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
  { id: 'sniper', name: 'Sniper', weapon: 'rifle', style: 'ranged', desc: 'Line up enemies behind your target and use Hold Breath before firing. Load rifle rounds for extra damage at long range.' },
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

// Use the same primary attribute as class selection. Spending stat points,
// swapping equipment or changing combat mode never moves the class bonus.
const GATHER_ATTRIBUTE = { mining: 'str', woodcutting: 'str', fishing: 'dex', hunter: 'dex', foraging: 'dex' };
const PRODUCTION_ATTRIBUTE = { smithing: 'str', construction: 'str', fletching: 'dex', crafting: 'dex' };
function classSkillRate(classId, attribute) {
  const style = CLASS_BY_ID[classId]?.style;
  return style && attrForMode(style) === attribute ? 1.5 : 1;
}

export function classGatheringRate(classId, skill) {
  // The Fisher shares Dexterity's 50% fishing speed and keeps its diving perk.
  if (skill === 'diving') return classId === 'firefighter' ? 1.25 : fisherGatheringRate(classId);
  const rate = classSkillRate(classId, GATHER_ATTRIBUTE[skill]);
  const trapper = skill === 'hunter' && (classId === 'ranger' || classId === 'wildlife_rescuer');
  return trapper ? rate + 0.25 : rate;
}

export function classProductionXpRate(classId, skill) {
  return classSkillRate(classId, PRODUCTION_ATTRIBUTE[skill]);
}

// Armour families: each class wears one kind of helm, body and legs armour.
export const ARMOUR_FAMILIES = {
  plate: { name: 'Plate', desc: 'Heavy metal armour: the most Defence, and it pierces armour.', stat: 'armour piercing' },
  leather: { name: 'Scout leather', desc: 'Light studded leather: less Defence, but extra Attack, crit chance, crit damage and armour piercing.', stat: 'armour piercing and crit damage' },
  hide: { name: 'Hide', desc: 'Archers\u2019 hide: Ranged bonus, armour piercing and quicker shots.', stat: 'armour piercing' },
  robes: { name: 'Robes', desc: 'Casters\u2019 robes: Magic bonus, Magic bonus % and armour piercing for spells.', stat: 'armour piercing and magic bonus' },
  dancewear: { name: 'Dancewear', desc: 'Silk and gold outfits: Dance bonus, armour piercing and lifesteal.', stat: 'armour piercing and lifesteal' },
};
export const ARMOUR_FAMILY = {
  swordsman: 'plate', paladin: 'plate', knight: 'plate', berserker: 'plate', juggernaut: 'plate', gladiator: 'plate', lancer: 'plate', halberdier: 'plate',
  rogue: 'leather', corsair: 'leather', brawler: 'leather', samurai: 'leather',
  archer: 'hide', ranger: 'hide', wizard: 'robes', sorcerer: 'robes', dancer: 'dancewear',
  pistoler: 'hide', ninja: 'leather', merchant: 'hide', sniper: 'hide',
  monk: 'leather', priest: 'robes', zealot: 'robes',
  ...Object.fromEntries(PROFESSIONS.map(({ id, armour }) => [id, armour])),
};
// Ninjas throw a shuriken from each hand (the off-hand one goes where a shield
// would), so no shield-slot piece (shield, buckler, quiver or tome) is for them.
// Nor for Monks: monk knuckles on one hand and monk gloves on the other.
// Nor for the classes whose own weapon is free-handed (FREE_HAND_TYPES in
// items.js): that weapon carries a shield's worth of grip instead.
export const NO_SHIELD_CLASSES = new Set(['ninja', 'monk',
  ...CLASSES.filter((c) => FREE_HAND_TYPES.has(c.weapon)).map((c) => c.id)]);
export const NO_SHIELD_MSG = 'Ninjas fight with a shuriken in each hand: no shields.';
const NO_SHIELD_MSGS = { monk: 'Monks fight with knuckles and gloves, one on each hand: no shields.',
  fisher: 'Fishers wear a tackle box in the off-hand slot.',
  barber: 'Barbers keep the other hand for the comb: no shields. Barber shears make up for it.',
  hawker: 'Hawkers keep the other hand for the spatula: no shields. Woks make up for it.',
  delivery_rider: 'Delivery Riders keep the other hand on the handlebar: no shields. Delivery bags make up for it.',
  unemployed: 'The Unemployed keep the other hand for job applications: no shields. Folding umbrellas make up for it.',
  estate_technician: 'Estate Technicians keep the other hand for the toolbox: no shields. Service spanners make up for it.',
  property_agent: 'Property Agents keep the other hand on the phone: no shields. Open house signboards make up for it.',
  personal_trainer: 'Personal Trainers keep the other hand for the protein shake: no shields. Kettlebells make up for it.',
  bus_captain: 'Bus Captains keep both hands on the wheel: no shields. Steering wheels make up for it.',
  merchant: 'Merchants keep the other hand on the purse: no shields or quivers. Canes make up for it.',
  firefighter: 'Firefighters need the other hand on the hose: no shields or quivers. Rescue hoses make up for it.',
  wildlife_rescuer: 'Wildlife Rescuers keep the other hand free for the animals: no shields or quivers. Rescue nets make up for it.',
  social_influencer: 'Influencers keep the other hand for the phone: no shields or quivers. Selfie sticks make up for it.',
  startup_founder: 'Founders keep the other hand for the coffee: no shields or quivers. Laptops make up for it.' };
// Check the class itself so changing to a secondary weapon or a tool cannot
// open up a shield slot. Fitted copies use their original design's type.
export const tomeOnly = (classId) => CLASS_BY_ID[classId]?.style === 'magic';
export function isTome(id) {
  const item = ITEMS[id];
  return item?.equip?.slot === 'shield' && (item.equip.tome === true || /_tome$/.test(item.fieldBase || id));
}
/** Why this class cannot equip a shield (NO_SHIELD_MSG is the Ninja's). */
export const noShieldMsg = (classId) => tomeOnly(classId)
  ? `The ${CLASS_BY_ID[classId].name} can only hold a tome in the off-hand.`
  : NO_SHIELD_MSGS[classId] || NO_SHIELD_MSG;
/** Pass the intended slot when considering a second weapon for the off-hand. */
export function shieldBarred(classId, id, slot = ITEMS[id]?.equip?.slot) {
  if (slot !== 'shield' || !id) return false;
  if (tomeOnly(classId)) return !isTome(id);
  const eq = ITEMS[id]?.equip;
  return eq?.slot === 'shield' && !eq.weaponType
    && (NO_SHIELD_CLASSES.has(classId) || (classId === 'fisher' && !eq.tackleBox));
}
/** Can this class wear this item, by armour family and any class restriction? */
export function canWear(classId, id) {
  if (shieldBarred(classId, id)) return false;
  const eq = ITEMS[id]?.equip;
  if (eq?.classId && eq.classId !== classId && (classId || eq.tackleBox)) return false;
  return !eq?.family || !classId || ARMOUR_FAMILY[classId] === eq.family;
}
// Each class also wields one secondary weapon type of its own fighting style
// (its main type stays its identity: starter weapon, perks, abilities).
export const SECONDARY_WEAPON = {
  // The Samurai takes the parang, a short chopping blade like a wakizashi: two dual-wielded
  // kerambits out-damaged a lone katana by half again.
  swordsman: 'parang', corsair: 'parang', berserker: 'parang', gladiator: 'parang', samurai: 'parang',
  rogue: 'kerambit', brawler: 'kerambit',
  paladin: 'toya', knight: 'toya', juggernaut: 'toya', lancer: 'toya', halberdier: 'toya',
  archer: 'crossbow', ranger: 'crossbow', sniper: 'crossbow',
  pistoler: 'chakram', ninja: 'chakram', merchant: 'chakram',
  wizard: 'orb', sorcerer: 'orb', dancer: 'fan',
  // The Monk's monk gloves are worn on the other hand from its knuckles (one dual-wield
  // kind, see dualType in equipment.js): a palm strike after every punch.
  monk: 'monk_gloves',
  // The Priest's orbs and the Zealot's censers: each is the other's second weapon
  // (the orb stays the Wizard's and Sorcerer's second too).
  priest: 'censer', zealot: 'orb',
  ...Object.fromEntries(PROFESSIONS.map(({ id, secondary }) => [id, secondary])),
};
/** Can this class wield this weapon type? (Its own type or its secondary; no class = anything.) */
export function canWield(classId, type) { const c = CLASS_BY_ID[classId]; return !c || !type || c.weapon === type || SECONDARY_WEAPON[classId] === type; }
export const classesForType = (t) => CLASSES.filter((c) => canWield(c.id, t));
// The share of a class's weapon drops that are its second type: a quarter, but half
// for a Monk, which always wears both (its gloves on the other hand).
const SECOND_SHARE = { monk: 0.5 };

const classWeaponAt = (type, level) => bestClassGear(weaponsOfType(type).filter((id) => !UNIQUES.has(id)), level);
const bossArmour = new Map();

function bestClassGear(ids, level) {
  let best, highest = 0;
  for (const id of ids) {
    const tier = equipmentPower(id);
    if (tier <= level && tier > highest) {
      best = id;
      highest = tier;
    }
  }
  return best;
}

function classArmourAt(classId, slot, level) {
  const family = ARMOUR_FAMILY[classId], key = `${family}:${slot}`;
  if (!bossArmour.has(key)) {
    bossArmour.set(key, Object.keys(ITEMS).filter((id) => {
      const item = ITEMS[id];
      return !item.fieldBase && !item.bossReward && !item.sidegrade && !item.aworthy && !item.highTier
        && item.equip?.family === family && item.equip?.slot === slot;
    }));
  }
  return bestClassGear(bossArmour.get(key), level);
}

/** The possible results of a boss's class gear roll, for the item Codex. */
export function classGearOptions(classId, level) {
  const cls = CLASS_BY_ID[classId];
  if (!cls) return [];
  return [cls.weapon, SECONDARY_WEAPON[classId]].filter(Boolean).map((type) => classWeaponAt(type, level))
    .concat(ARMOUR_SLOTS.map((slot) => classArmourAt(classId, slot, level))).filter(Boolean);
}

/** A piece of gear for a class at about a monster's level: its weapon type or
 *  its armour family, the best one that level allows (for boss drops). */
export function classGearFor(classId, level, rand = Math.random) {
  const cls = CLASS_BY_ID[classId];
  if (!cls) return null;
  if (rand() < 0.5) {
    const type = SECONDARY_WEAPON[classId] && rand() < (SECOND_SHARE[classId] || 0.25) ? SECONDARY_WEAPON[classId] : cls.weapon;
    return classWeaponAt(type, level);
  }
  return classArmourAt(classId, ARMOUR_SLOTS[Math.floor(rand() * ARMOUR_SLOTS.length)], level);
}

/** The piece of a family that best matches another piece's slot and level (for loot).
 *  Each answer is kept (like weaponsOfType): it is a pass over every item, and a
 *  late-game fight asks it for drop after drop. */
const _equivArmour = new Map();
export function equivalentArmour(id, family) {
  const key = `${id}|${family}`;
  let v = _equivArmour.get(key);
  if (v === undefined) _equivArmour.set(key, (v = findEquivalentArmour(id, family)));
  return v;
}
// Each family's pieces, in item order, gathered in one pass over every item the
// first time the family is asked about (each new drop used to make that pass).
const _familyPieces = new Map();
const familyPieces = (family) => {
  let list = _familyPieces.get(family);
  if (!list) {
    list = Object.keys(ITEMS).filter((id) => {
      const item = ITEMS[id];
      return !item.fieldBase && !item.bossReward && !item.aworthy && !item.highTier && !item.sidegrade && item.equip?.family === family;
    });
    _familyPieces.set(family, list);
  }
  return list;
};
function findEquivalentArmour(id, family) {
  const eq = ITEMS[id]?.equip;
  if (!eq) return id;
  if (ITEMS[id].highTier) return workshopEquivalent(id, `${family}:${eq.slot}`) || id;
  const lvl = equipmentPower(id);
  const metal = id.split('_')[0];
  let best = null;
  for (const x of familyPieces(family)) {
    if (ITEMS[x].equip.slot !== eq.slot || equipmentPower(x) > lvl) continue;
    // Highest level that fits; on a tie, the same metal tier (rune plate -> rune scout).
    if (!best || equipmentPower(x) > equipmentPower(best) || (equipmentPower(x) === equipmentPower(best) && x.startsWith(metal + '_'))) best = x;
  }
  return best || id;
}
// Melee cleave: the share of a hit that sweeps into foes next to the target.
// Every melee weapon cleaves; the quick ones (scimitars, claws) sweep a smaller
// share, since they swing so much more often.
export const CLEAVE_SHARE = {
  scimitar: 0.25, claws: 0.25, dagger: 0.35, sword: 0.45, mace: 0.45, katana: 0.45, longsword: 0.5, spear: 0.4,
  battleaxe: 0.65, warhammer: 0.6, '2h_sword': 0.7, halberd: 0.65, cane: 0.4, parang: 0.55, kerambit: 0.25, toya: 0.5,
  wok: 0.45, clipboard: 0.4, delivery_bag: 0.4, patrol_baton: 0.35, folding_umbrella: 0.5, service_spanner: 0.45, steering_wheel: 0.5, barber_shears: 0.3,
  open_house_sign: 0.45,   // the signboard swings wide
  knuckles: 0.25, monk_gloves: 0.35,   // the Monk's: quick knuckle jabs sweep little, heavier palm strikes a bit more
  kettlebell: 0.5,   // the Personal Trainer's: a heavy, slow swing through the crowd
  queue_stanchion: 0.4, durian_crate: 0.46, salvage_sack: 0.42,
};
export const CLASS_FOR_WEAPON = Object.fromEntries(CLASSES.map((c) => [c.weapon, c]));
export const WEAPON_TYPE_NAMES = {
  dagger: 'daggers', sword: 'swords', scimitar: 'scimitars', mace: 'maces', longsword: 'longswords', battleaxe: 'battleaxes',
  warhammer: 'warhammers', '2h_sword': '2h swords', spear: 'spears', claws: 'claws', katana: 'katanas', halberd: 'halberds',
  shortbow: 'shortbows', longbow: 'longbows', staff: 'staves', wand: 'wands', whip: 'whips',
  pistol: 'pistols', shuriken: 'shurikens', cane: 'canes', rifle: 'sniper rifles',
  parang: 'parangs', kerambit: 'kerambits', toya: 'toya staves', crossbow: 'crossbows', chakram: 'chakrams', orb: 'orbs', fan: 'war fans',
  knuckles: 'monk knuckles', monk_gloves: 'monk gloves', censer: 'censers',
  ...Object.fromEntries(PROFESSIONS.map(({ weapon, weaponName }) => [weapon, weaponName])),
};

/** Weapon type of an item (null for non-weapons and tools). */
export const weaponTypeOf = (id) => ITEMS[id]?.equip?.weaponType || null;
/** A boss's signature weapon is made for one class: since orbs and censers are
 *  more than one class's weapon (the Priest's orbs are the Wizard's second, and so
 *  on), another class can't wield it, though its type is theirs. For the rest it
 *  stays a trophy or something to trade (Game.dropLoot). */
export const sigBarred = (classId, id) => { const c = ITEMS[id]?.signature?.classId; return !!classId && !!c && c !== classId; };

/** The class's own first weapon (the lowest-level weapon of its type). */
export function starterWeapon(classId) {
  return weaponsOfType(CLASS_BY_ID[classId].weapon)[0];
}

let _byType = null;
/** Every weapon of a type, lowest level first (uniques included). */
export function weaponsOfType(type) {
  // Every type's list is sorted out in one pass over the items, the first time
  // any is asked for: the class picker asks for each class's type in turn, and
  // a pass over every item per type froze a slow phone for half a second.
  if (!_byType) {
    _byType = {};
    for (const id of Object.keys(ITEMS)) {
      const t = ITEMS[id].equip?.weaponType;
      if (t) (_byType[t] ||= []).push(id);
    }
    const req = (id) => Math.max(0, ...Object.values(ITEMS[id].equip.req || {}));
    for (const ids of Object.values(_byType)) ids.sort((a, b) => req(a) - req(b) || (ITEMS[a].value || 0) - (ITEMS[b].value || 0));
  }
  return (_byType[type] ||= []);
}

/** The weapon of `type` that best matches another weapon's level (for loot). */
export function equivalentWeapon(id, type) {
  if (ITEMS[id]?.highTier) return workshopEquivalent(id, type) || id;
  return classWeaponAt(type, equipmentPower(id)) || id;
}
// Authored rewards and workshop gear have their own sources outside the standard tier ladder.
const UNIQUES = new Set(['tiger_kris', 'merlion_blade', 'cursed_cutlass', 'seraph_blade', 'megalodon_jaw', 'granite_maul', 'void_blade', 'leviathan_trident', 'tiger_fang',
  ...Object.values(ITEMS).filter((it) => it.fieldBase || it.signature || it.bossReward || it.aworthy || it.highTier || it.sidegrade).map((it) => it.id)]);
