import { NEIGHBOURHOOD_PROFESSIONS } from './neighbourhoodProfessions.js';
// Each class has two ranks of its own piece. The slot and secondary stats
// follow its fighting style, and both ranks can be crafted or won in combat.
// Kept independent of the item and class registries so both can read the table.
import { combatDropChance, lootUnlock } from './combatDrops.js';

const designs = [
  ['rogue', 'Smokeweave gloves', 'hands', 'melee', { crit: 4, lifesteal: 2 }],
  ['swordsman', 'Guardline signet', 'ring', 'melee', { atkPct: 3, defence: 7 }],
  ['corsair', 'Tidemark boots', 'feet', 'melee', { haste: 4, lifesteal: 1, atkPct: 6 }],
  ['paladin', 'Sunward amulet', 'amulet', 'melee', { prayer: 8, pierce: 3 }],
  ['knight', 'Bastion mantle', 'cape', 'melee', { defence: 13, hp: 8 }],
  ['berserker', 'Roarband', 'ring', 'melee', { critDmg: 10, atkPct: 2 }],
  ['juggernaut', 'Granite tread boots', 'feet', 'melee', { defence: 9, pierce: 5 }],
  ['gladiator', 'Arena handwraps', 'hands', 'melee', { bossDmg: 6, haste: 2 }],
  ['lancer', 'Pennant cape', 'cape', 'melee', { pierce: 4, haste: 2 }],
  ['brawler', 'Knockout wraps', 'hands', 'melee', { crit: 3, critDmg: 6 }],
  ['samurai', 'Crane crest pendant', 'amulet', 'melee', { crit: 4, critDmg: 5 }],
  ['halberdier', 'Gatebreaker signet', 'ring', 'melee', { bossDmg: 5, pierce: 4 }],
  ['monk', 'Stillwater wraps', 'hands', 'melee', { lifesteal: 3, hp: 10 }],
  ['merchant', 'Ledger charm', 'amulet', 'ranged', { mobDmg: 6, hp: 6 }],
  ['archer', 'Fletchguard bracers', 'hands', 'ranged', { haste: 3, mobDmg: 4 }],
  ['ranger', 'Trailwind cloak', 'cape', 'ranged', { pierce: 4, lifesteal: 2 }],
  ['pistoler', 'Twinshot gloves', 'hands', 'ranged', { haste: 4, crit: 2 }],
  ['sniper', 'Farwatch signet', 'ring', 'ranged', { critDmg: 8, bossDmg: 4 }],
  ['ninja', 'Nightstep tabi', 'feet', 'ranged', { crit: 4, haste: 2 }],
  ['wizard', 'Stormscript pendant', 'amulet', 'magic', { magPct: 3, pierce: 3 }],
  ['sorcerer', 'Quickweave gloves', 'hands', 'magic', { haste: 4, magPct: 2 }],
  ['priest', 'Dawnbell pendant', 'amulet', 'magic', { prayer: 10, lifesteal: 2 }],
  ['zealot', 'Ashen vow mantle', 'cape', 'magic', { magPct: 4, bossDmg: 3 }],
  ['dancer', 'Ribbonstep anklets', 'feet', 'dance', { haste: 3, lifesteal: 3 }],
  ['hawker', 'Stall mitts', 'hands', 'melee', { haste: 3, mobDmg: 4 }],
  ['fisher', 'Deck boots', 'feet', 'ranged', { pierce: 4, bossDmg: 3 }],
  ['tailor', 'Silver thimble', 'ring', 'magic', { pierce: 4, magPct: 3 }],
  ['delivery_rider', 'Rainproof trainers', 'feet', 'melee', { haste: 4, hp: 7 }],
  ['tuition_teacher', 'Study pendant', 'amulet', 'magic', { magPct: 3, crit: 3 }],
  ['civil_servant', 'Service lanyard', 'amulet', 'melee', { defence: 9, bossDmg: 4 }],
  ['policeman', 'Patrol badge', 'amulet', 'melee', { defence: 10, pierce: 3 }],
  ['ns_regular', 'Field gloves', 'hands', 'ranged', { pierce: 4, bossDmg: 3 }],
  ['unemployed', 'Make-do trainers', 'feet', 'melee', { hp: 8, lifesteal: 3 }],
  ['firefighter', 'Rescue cape', 'cape', 'ranged', { defence: 8, haste: 3 }],
  ['staff_nurse', 'Ward shoes', 'feet', 'magic', { lifesteal: 2, magPct: 3 }],
  ['estate_technician', 'Maintenance gloves', 'hands', 'melee', { pierce: 4, atkPct: 3 }],
  ['bus_captain', 'Route lanyard', 'amulet', 'melee', { defence: 9, hp: 5 }],   // (hp 7 put the gilded one within 25% of the A-Worthy amulet)
  ['barber', 'Three-cut cape', 'cape', 'melee', { crit: 3, pierce: 4 }],
  ['florist', 'Orchid pendant', 'amulet', 'magic', { magPct: 3, lifesteal: 2 }],
  ['wildlife_rescuer', 'Field rescue gloves', 'hands', 'ranged', { haste: 3, pierce: 3 }],
  ['social_influencer', 'Phone lanyard', 'amulet', 'ranged', { haste: 3, crit: 3 }, 'A phone on a sparkly lanyard. Phone at 4% battery, as always.'],
  ['financial_advisor', 'Laminated business cards', 'amulet', 'magic', { magPct: 3, bossDmg: 3 }, 'Business cards (laminated), worn on a lanyard. Hands one to every monster, whether it asked or not.'],
  ['property_agent', 'Lanyard of keys', 'amulet', 'melee', { crit: 3, atkPct: 3 }, 'A jangling lanyard of keys to units you have never actually seen. One of them must open something.'],
  ['middle_manager', 'Okayest manager mug', 'ring', 'magic', { magPct: 3, haste: 3 }, 'A coffee mug that says “World’s Okayest Manager”. Worn on one finger, by the handle, at every meeting.'],
  ['startup_founder', 'Founder lanyard', 'amulet', 'ranged', { haste: 3, bossDmg: 3 }, 'A conference lanyard that says FOUNDER in very large letters. Also CEO, CTO and Head of Snacks.'],
  ['personal_trainer', 'Trainer’s stopwatch', 'amulet', 'melee', { crit: 3, lifesteal: 2 }, 'A stopwatch on a lanyard. Your rest time is up. It was up before you started.'],
  ...NEIGHBOURHOOD_PROFESSIONS.map(({ id, style, gear: [name, slot, traits], desc }) => [id, name, slot, style, traits, desc]),
  ['grab_driver', 'Five-star driver pendant', 'amulet', 'melee', { haste: 3, crit: 3 },
    'A jade map pin with five tiny stars. The passenger who left it on the back seat rated the ride six out of five.'],
];

export const CLASS_EQUIPMENT_DROP_CHANCE = combatDropChance(0.16);
// Two regions per rank. Base pieces require a level 180 boss and gilded
// pieces require 495. Preserve eligible routes when replacing early fights.
const baseBossPools = [
  ['arowana_emperor', 'ancient_tembusu', 'hungry_ghost_king', 'night_safari_tiger', 'toyol_kingpin', 'mangrove_hydra',
    'merlion', 'timah_drake', 'nian_beast', 'strangler_fig_mother', 'durian_behemoth', 'boar_king'],
  ['spider_queen', 'kranji_bullfrog_emperor', 'buaya_putih', 'sea_eagle_sovereign', 'reservoir_serpent', 'chilli_crab',
    'bedok_bandit_lord', 'lion_of_light', 'hantu_tinggi', 'slag_titan', 'kelong_king_crab', 'sand_scorpion_king',
    'kranji_buffalo_king', 'bandit_kingpin'],
];
const gildedBossPools = [
  ['rune_golem', 'porcelain_tide_queen', 'supertree_guardian', 'langsuir_matriarch', 'sentosa_megalodon', 'dragon_kiln_wyrm',
    'shadow_panther', 'duyung_queen', 'coney_behemoth', 'orang_minyak', 'great_argus_monarch', 'kusu_tortoise'],
  ['abyssal_oarfish', 'canopy_lantern', 'monsoon_weaver', 'harimau_jadian', 'bunian_queen', 'typhoon_mother',
    'void_eel_leviathan', 'rift_tyrant', 'tuas_crane_colossus', 'drowned_admiral', 'jenglot_sovereign', 'eternal_wyrm'],
];
const tiers = [
  { prefix: '', wear: 60, craft: 55, gem: 'emerald', bar: 'mithril_bar', barQty: 3, xp: 180, value: 18000, bossPools: baseBossPools },
  { prefix: 'gilded_', wear: 165, craft: 155, gem: 'diamond', bar: 'orichalcum_bar', barQty: 4, xp: 660, value: 440000, bossPools: gildedBossPools },
];
const bases = {
  hands: [7, 19], feet: [6, 16], amulet: [15, 33], cape: [8, 18], ring: [7, 15],
};

export const CLASS_EQUIPMENT = tiers.flatMap((tier, index) => designs.map(([classId, name, slot, style, traits, examine], classIndex) => {
  return {
    id: `${tier.prefix}class_gear_${classId}`, name: index ? `Gilded ${name.toLowerCase()}` : name, classId, slot, style, ...(examine && { examine }),
    power: bases[slot][index], defence: ['hands', 'feet'].includes(slot) ? (index ? 23 : 11) : (index ? 7 : 3),
    traits: Object.fromEntries(Object.entries(traits).map(([stat, value]) => [stat, Math.round(value * (index ? 1.8 : 1))])),
    wear: tier.wear, value: tier.value, bosses: tier.bossPools.map((pool) => pool[classIndex % pool.length]),
    recipe: {
      level: tier.craft, xp: tier.xp,
      inputs: [{ id: tier.bar, qty: tier.barQty }, { id: tier.gem, qty: index ? 2 : 1 }, { id: 'wool', qty: slot === 'cape' ? 3 : 1 }],
    },
  };
}));

export const classEquipmentFrom = (bossId, classId) =>
  CLASS_EQUIPMENT.filter((gear) => (!classId || gear.classId === classId) && gear.bosses.includes(bossId));

/** World champions drop the highest class rank their combat level qualifies for. */
export function classEquipmentFromChampion(level, classId) {
  const tier = tiers.findLast(({ wear }) => level >= lootUnlock(wear));
  return tier ? CLASS_EQUIPMENT.filter((gear) => gear.wear === tier.wear && (!classId || gear.classId === classId)) : [];
}
