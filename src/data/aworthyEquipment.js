import { NEIGHBOURHOOD_PROFESSIONS } from './neighbourhoodProfessions.js';
// The pinnacle workshop uses late-boss crests and the island's existing materials.
export const AWORTHY_WEAR_LEVEL = 1000;
export const AWORTHY_CRAFT_LEVEL = 1000;
export const AWORTHY_CREST = 'aworthy_crest';
export const AWORTHY_CREST_REWARDS = Object.freeze({ eternal_wyrm: 1, singa_of_temasek: 2, jade_dragon: 3 });

// Each workshop material has two sources. A crafter can make it entirely
// from gathered resources, or earn it from the encounter that inspired it.
export const HIGH_TIERS = [
  { key: 'sunstone', name: 'Sunstone', level: 500, material: 'sunstone_heart', materialName: 'Sunstone heart',
    boss: 'spirit_of_badang', inputs: [['empyrean_bar', 1], ['ruby', 2], ['eternal_ash', 2]],
    art: 'ruby', tint: 'sepia(.82) hue-rotate(-25deg) saturate(2.7)', finish: 'Warm copper veins catch the light.' },
  { key: 'tempest', name: 'Tempest', level: 600, material: 'tempest_pearl', materialName: 'Tempest pearl',
    boss: 'monsoon_weaver', inputs: [['empyrean_nacre', 2], ['sapphire', 3], ['empyrean_logs', 1]],
    art: 'pearl', tint: 'sepia(.85) hue-rotate(158deg) saturate(2.5)', finish: 'Blue enamel ripples like rain on the strait.' },
  { key: 'verdant', name: 'Verdant', level: 700, material: 'verdant_resin', materialName: 'Verdant resin',
    boss: 'bunian_queen', inputs: [['empyrean_logs', 3], ['emerald', 2], ['dawnfern_frond', 2]],
    art: 'emerald', tint: 'sepia(.82) hue-rotate(86deg) saturate(2.4)', finish: 'Tiny fern leaves lie beneath green lacquer.' },
  { key: 'eclipse', name: 'Eclipse', level: 800, material: 'eclipse_shard', materialName: 'Eclipse shard',
    boss: 'eclipse_archivist', inputs: [['empyrean_ash', 4], ['celestial_crystal', 2], ['empyrean_bar', 2]],
    art: 'starmetal_ore', tint: 'sepia(.9) hue-rotate(225deg) saturate(3) brightness(.86)', finish: 'A violet rim glows around a dark centre.' },
  { key: 'aurora', name: 'Aurora', level: 900, material: 'aurora_prism', materialName: 'Aurora prism',
    boss: 'celestial_garuda', inputs: [['empyrean_nacre', 4], ['diamond', 3], ['dawn_silk_paper', 2]],
    art: 'celestial_crystal', tint: 'sepia(.7) hue-rotate(125deg) saturate(2) brightness(1.14)', finish: 'Pale bands of turquoise shimmer across the surface.' },
];

export const highGearId = (tier, id) => id.replace(/^aworthy_/, tier.key + '_');

const weapon = [
  ['dagger', 'Dawnpoint dagger'], ['sword', 'Oathkeeper sword'], ['scimitar', 'Tidecrest scimitar'], ['mace', 'Sunwarden mace'],
  ['longsword', 'Vigil longsword'], ['battleaxe', 'Stormcleaver battleaxe'], ['warhammer', 'Citadel warhammer'], ['2h_sword', 'Horizon greatsword'],
  ['spear', 'Skylance spear'], ['claws', 'Silverclaw gauntlets'], ['katana', 'Moonwake katana'], ['halberd', 'Gatewatch halberd'],
  ['knuckles', 'Stillwater knuckles'], ['cane', 'Goldleaf cane'], ['bow', 'Swiftwing shortbow'], ['longbow', 'Farreach longbow'],
  ['pistol', 'Brightspark pistol'], ['rifle', 'Farwatch rifle'], ['shuriken', 'Nightstar shuriken'], ['staff', 'Beacon staff'],
  ['wand', 'Firstlight wand'], ['orb', 'Daybreak orb'], ['censer', 'Vigilfire censer'], ['whip', 'Ribbonlight whip'],
  ['parang', 'Rainforest parang'], ['kerambit', 'Crescent kerambit'], ['toya', 'Wayfarer toya'], ['crossbow', 'Windlass crossbow'],
  ['chakram', 'Sunwheel chakram'], ['fan', 'Starpetal war fan'], ['monk_gloves', 'Open Palm gloves'],
  ['wok', 'Evening Market wok'], ['casting_rod', 'Kelong combat rod'], ['thread_spool', 'Golden Seam spool'],
  ['delivery_bag', 'Island Route bag'], ['workbook', 'Full Marks workbook'], ['clipboard', 'Town Hall briefcase'],
  ['patrol_baton', 'Night Watch baton'], ['service_carbine', 'Island Sentinel carbine'], ['folding_umbrella', 'Silver Lining umbrella'],
  ['rescue_hose', 'Harbour Rescue hose'], ['first_aid_kit', 'Night Shift first-aid kit'], ['service_spanner', 'Founders’ service spanner'],
  ['steering_wheel', 'Last Service wheel'], ['barber_shears', 'Golden Fade shears'], ['flower_basket', 'Garden City basket'], ['rescue_net', 'Canopy Rescue net'],
  ['selfie_stick', 'Verified Gold selfie stick'], ['calculator', 'Blue Chip calculator'],
  ['open_house_sign', 'Prime District open house signboard'], ['laser_pointer', 'Corner Office laser pointer'],
  ['laptop', 'Unicorn laptop'], ['kettlebell', 'Personal Best kettlebell'],
  ...NEIGHBOURHOOD_PROFESSIONS.map(({ weapon, aworthy }) => [weapon, aworthy]),
];
const woodWeapons = new Set(['cane', 'bow', 'longbow', 'staff', 'wand', 'toya', 'crossbow', 'fan', 'whip', 'casting_rod', 'clipboard', 'folding_umbrella', 'flower_basket', 'rescue_net']);
const armour = [
  ['full_helm', 'Vanguard full helm'], ['platebody', 'Vanguard platebody'], ['platelegs', 'Vanguard platelegs'],
  ['gauntlets', 'Vanguard gauntlets'], ['boots', 'Vanguard boots'],
  ['scout_hood', 'Pathfinder hood'], ['scout_jerkin', 'Pathfinder jerkin'], ['scout_breeches', 'Pathfinder breeches'],
  ['scout_gloves', 'Pathfinder gloves'], ['scout_boots', 'Pathfinder boots'],
  ['hide_coif', 'Windrunner coif', 'eternalhide_coif'], ['hide_body', 'Windrunner hide vest', 'eternalhide_body'], ['hide_chaps', 'Windrunner chaps', 'eternalhide_chaps'],
  ['hide_vambraces', 'Windrunner vambraces'], ['hide_boots', 'Windrunner boots'],
  ['hat', 'Luminary hat'], ['robe_top', 'Luminary robe top'], ['robe_bottom', 'Luminary robe skirt'],
  ['mage_gloves', 'Luminary gloves'], ['mage_boots', 'Luminary boots'],
  ['headdress', 'Moonstep diadem'], ['dancer_top', 'Moonstep bolero'], ['dancer_skirt', 'Moonstep skirt'],
  ['bangles', 'Moonstep bangles'], ['slippers', 'Moonstep slippers'],
];
const castArmour = new Set(['hat', 'robe_top', 'robe_bottom', 'mage_gloves', 'mage_boots', 'headdress', 'dancer_top', 'dancer_skirt', 'bangles', 'slippers']);

const gear = (key, name, base, group, crests, inputs) => ({
  id: `aworthy_${key}`, name: `A-Worthy ${name}`, base, group,
  inputs: [[AWORTHY_CREST, crests], ...inputs],
});
export const AWORTHY_EQUIPMENT = [
  ...weapon.map(([key, name]) => gear(key, name, `eternal_${key}`, 'weapon', 3,
    woodWeapons.has(key) ? [['eternal_heartwood', 4], ['eternal_bar', 2]] : [['eternal_bar', 5], ['eternal_heartwood', 1]])),
  ...armour.map(([key, name, base = `eternal_${key}`]) => gear(key, name, base, 'armour', 2,
    castArmour.has(key) ? [['gilt_paper', 3], ['wool', 6], ['eternal_bar', 2]]
      : key.startsWith('scout_') || key.startsWith('hide_') ? [['naga_scale', 6], ['eternal_bar', 3]] : [['eternal_bar', 5]])),
  gear('kiteshield', 'Bastion kite shield', 'eternal_kiteshield', 'guard', 2, [['eternal_bar', 5]]),
  gear('buckler', 'Duelcrest buckler', 'eternal_buckler', 'guard', 2, [['eternal_bar', 4], ['eternal_heartwood', 2]]),
  gear('quiver', 'Windrunner quiver', 'eternal_quiver', 'guard', 2, [['naga_scale', 5], ['eternal_heartwood', 3]]),
  gear('tackle_box', 'Kelong tackle box', 'eternal_tackle_box', 'guard', 2, [['eternal_bar', 3], ['eternal_heartwood', 3]]),
  gear('tome', 'Beacon tome', 'merlion_tome', 'tome', 2, [['gilt_paper', 8], ['eternal_bar', 2]]),
  gear('ring', 'Founders’ signet', 'celestial_ring', 'jewel', 2, [['eternal_bar', 3], ['diamond', 2]]),
  gear('amulet', 'Daystar amulet', 'eternal_amulet', 'jewel', 2, [['eternal_bar', 3], ['celestial_crystal', 2]]),
  gear('cape', 'Island Champion cape', 'eternal_sash', 'cape', 2, [['gilt_paper', 4], ['wool', 8], ['eternal_bar', 2]]),
];

const SCALING_STATS = new Set(['attack', 'strength', 'ranged', 'magic', 'magicStr', 'dance', 'defence', 'hp']);
const STAT_MULT = { weapon: 2.4, armour: 1.65, guard: 1.65, jewel: 2.05 };
const RANGED_OFFHAND_MULT = 4.2;
// Compare against the strongest alternative the same class can equip.
// Slower secondary weapons need a larger bonus to compete with fast signatures.
const SLOT_COMPETITION = {
  // One pair of claws makes one direct strike. Two kerambits get another
  // strike at 60%, and both contribute haste. Leave room for the claw bleed.
  aworthy_claws: 3.95,
  aworthy_parang: 7.6, aworthy_crossbow: 4.9, aworthy_chakram: 5.1,
  aworthy_kerambit: 3.1, aworthy_toya: 2.8, aworthy_casting_rod: 2.9, aworthy_dagger: 2.75,
  // The Delivery Rider's bag swings slowly since it moved to melee (#858): at
  // the plain x2.4 a Delivery Rider hit harder with a plain eternal toya.
  aworthy_delivery_bag: 3.4,
  aworthy_orb: 2.6, aworthy_wand: 2.55, aworthy_workbook: 2.6, aworthy_first_aid_kit: 2.6, aworthy_flower_basket: 2.6, aworthy_calculator: 2.6, aworthy_laser_pointer: 2.6,
  aworthy_buckler: 3.2, aworthy_quiver: RANGED_OFFHAND_MULT, aworthy_tackle_box: RANGED_OFFHAND_MULT, aworthy_ring: 3.1,
};
// Flat stats alone can leave a crest weapon behind a signature in Equip Best.
// This multiplier includes the base's existing physical or spell damage bonus.
const WEAPON_DAMAGE_MULT = {
  aworthy_orb: 2.1, aworthy_fan: 1.92, aworthy_scimitar: 1.65, aworthy_censer: 1.6,
  aworthy_toya: 1.46, aworthy_cane: 1.43, aworthy_staff: 1.43, aworthy_wand: 1.4,
  aworthy_knuckles: 1.36, aworthy_thread_spool: 1.33, aworthy_kerambit: 1.33,
  aworthy_pistol: 1.29, aworthy_bow: 1.28, aworthy_claws: 1.23, aworthy_whip: 1.23,
  aworthy_workbook: 1.23, aworthy_clipboard: 1.22, aworthy_katana: 1.21,
  aworthy_delivery_bag: 1.2, aworthy_longbow: 1.2, aworthy_mace: 1.16,
  aworthy_sword: 1.16, aworthy_battleaxe: 1.16, aworthy_longsword: 1.15,
  aworthy_shuriken: 1.14, aworthy_spear: 1.14, aworthy_wok: 1.13,
  aworthy_rifle: 1.1, aworthy_warhammer: 1.1, aworthy_halberd: 1.1,
  aworthy_2h_sword: 1.08, aworthy_dagger: 1.08, aworthy_monk_gloves: 1.36,
  aworthy_patrol_baton: 1.26, aworthy_service_carbine: 1.3, aworthy_folding_umbrella: 1.26,
  aworthy_rescue_hose: 1.28, aworthy_first_aid_kit: 1.3, aworthy_service_spanner: 1.25,
  aworthy_steering_wheel: 1.24, aworthy_barber_shears: 1.28, aworthy_flower_basket: 1.3, aworthy_rescue_net: 1.28,
  aworthy_selfie_stick: 1.28, aworthy_calculator: 1.3,
  aworthy_open_house_sign: 1.26, aworthy_laser_pointer: 1.3,
  aworthy_laptop: 1.28, aworthy_kettlebell: 1.26,
};
export function aworthyBonuses(group, base, id) {
  if (group === 'tome') return { magic: 390, magicStr: 60, defence: 126, magPct: 18, prayer: 16 };
  if (group === 'cape') return { attack: 75, strength: 87, ranged: 105, magic: 83, magicStr: 18, dance: 132, defence: 63, crit: 6, bossDmg: 10, lifesteal: 4 };
  // Move the crest gear up together, retaining the existing relative weights
  // and keeping percentage bonuses separate from flat stats. A weapon's grip
  // provides defence independently of the type's offensive multiplier.
  const multiplier = 1.5 * (SLOT_COMPETITION[id] ?? STAT_MULT[group]);
  const bonuses = Object.fromEntries(Object.entries(base).map(([stat, amount]) => [
    stat, SCALING_STATS.has(stat) ? Math.round(amount * (group === 'weapon' && (stat === 'defence' || stat === 'hp')
      ? 1.5 * STAT_MULT.weapon : multiplier)) : amount,
  ]));
  if (id === 'aworthy_claws' && base.attack) bonuses.haste += 20;
  if (group === 'weapon' && WEAPON_DAMAGE_MULT[id] && (base.attack || base.ranged || base.magic || base.dance)) {
    const stat = base.magic ? 'magPct' : 'atkPct';
    bonuses[stat] = Math.ceil((100 + (base[stat] || 0)) * WEAPON_DAMAGE_MULT[id] - 100);
  }
  return bonuses;
}

// Six distinct steps from the previous equipment to the crest workshop. Keep
// a bigger final jump for A-Worthy. Speed, reach and attack type never change.
export function highTierBonuses(tier, base, peak) {
  const share = 0.18 + (tier.level - 500) * 0.0011;
  const bonuses = {};
  for (const [stat, end] of Object.entries(peak)) {
    if (stat === 'tier') continue;
    const start = base[stat] || 0;
    const value = Math.round(start + (end - start) * share);
    if (value) bonuses[stat] = value;
  }
  return bonuses;
}

// Only the five crest sets grant A-Worthy Resolve. Every workshop range
// rewards a matching helm, body and legs with a smaller stat bonus.
const WORKSHOP_SETS = [
  ['vanguard', 'Vanguard', ['full_helm', 'platebody', 'platelegs'], { defence: 120, attack: 45, strength: 60 }],
  ['pathfinder', 'Pathfinder', ['scout_hood', 'scout_jerkin', 'scout_breeches'], { attack: 55, strength: 45, critDmg: 12 }],
  ['windrunner', 'Windrunner', ['hide_coif', 'hide_body', 'hide_chaps'], { ranged: 105, defence: 30 }],
  ['luminary', 'Luminary', ['hat', 'robe_top', 'robe_bottom'], { magic: 105, magicStr: 20 }],
  ['moonstep', 'Moonstep', ['headdress', 'dancer_top', 'dancer_skirt'], { dance: 135, defence: 45 }],
];
function armourSets(key, label, scale) {
  return WORKSHOP_SETS.map(([id, name, pieces, bonus]) => ({
    id: `${key}_${id}`, name: `${label} ${name}`, pieces: pieces.map((piece) => `${key}_${piece}`),
    bonus: Object.fromEntries(Object.entries(bonus).map(([stat, value]) => [stat, Math.round(value * scale)])),
  }));
}
export const HIGH_TIER_SETS = HIGH_TIERS.flatMap(({ key, name, level }) => armourSets(key, name, 0.5 + level / 1000));
export const AWORTHY_SETS = armourSets('aworthy', 'A-Worthy', 1.6);
