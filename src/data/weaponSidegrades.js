// Workshop alternatives to the ordinary weapon ladders. Wear levels and
// speed stay aligned with the donor tier, while some raw power buys a trait
// suited to a different fight. Recipe materials are separate from the donor.
const designs = [
  {
    id: 'charcoal_wok', name: 'Charcoal wok', icon: '🍳', value: 230,
    artFrom: ['steel_wok', 'grayscale(.55) sepia(.18) brightness(.88)'],
    examine: 'A wok seasoned black over charcoal. Its thick rim trades a little striking power for Defence and extra life.',
    equip: { weaponType: 'wok', combatType: 'melee', req: { attack: 5 }, range: 2,
      bonuses: { attack: 12, strength: 11, speed: 4, defence: 5, hp: 3 } },
    recipe: { level: 22, xp: 54, inputs: [['steel_bar', 2], ['oak_logs', 1], ['coal', 1]] },
  },
  {
    id: 'ochre_tooth_dagger', name: 'Ochre tooth dagger', icon: '🗡️', value: 520,
    artFrom: ['mithril_dagger', 'sepia(.68) hue-rotate(-20deg) saturate(1.24) brightness(.97)'],
    examine: 'Ochre clay stains the grip of a narrow dagger. Its point favours critical hits and slips through a little armour.',
    equip: { weaponType: 'dagger', combatType: 'melee', req: { attack: 20 }, range: 2,
      bonuses: { attack: 11, strength: 9, speed: 4, crit: 4, pierce: 2 } },
    recipe: { level: 46, xp: 88, inputs: [['mithril_bar', 1], ['ochre_clay', 2], ['willow_logs', 1]] },
  },
  {
    id: 'pontoon_spear', name: 'Pontoon spear', icon: '🔱', value: 2600,
    artFrom: ['adamant_spear', 'hue-rotate(78deg) saturate(.78) brightness(.97)'],
    examine: 'A spear with a broad teak grip, balanced for standing your ground on a narrow pier. The fitting adds Defence and life.',
    equip: { weaponType: 'spear', combatType: 'melee', req: { attack: 30 }, range: 4,
      bonuses: { attack: 37, strength: 28, speed: 5, defence: 7, hp: 7 } },
    recipe: { level: 67, xp: 142, inputs: [['adamant_bar', 2], ['teak_logs', 1], ['feather', 3]] },
  },
  {
    id: 'breakwater_crossbow', name: 'Breakwater crossbow', icon: '🏹', value: 10500,
    artFrom: ['rune_crossbow', 'hue-rotate(-48deg) saturate(.84) brightness(1.04)'],
    examine: 'A squat crossbow bound with saltgrass. It fires a lighter bolt that bites more readily into armour.',
    equip: { weaponType: 'crossbow', combatType: 'ranged', req: { ranged: 40 }, range: 10, noAmmo: true,
      bonuses: { ranged: 69, speed: 5, pierce: 5, haste: 2 } },
    recipe: { level: 83, xp: 240, inputs: [['rune_bar', 2], ['rhu_logs', 2], ['saltgrass_fibre', 2]] },
  },
  {
    id: 'saltline_longbow', name: 'Saltline longbow', icon: '🏹', value: 1400,
    artFrom: ['magic_longbow', 'sepia(.4) hue-rotate(21deg) saturate(.76) brightness(1.04)'],
    examine: 'Waxed saltgrass keeps the slender bowstring taut in sea air. Shoots a little faster with a lighter draw.',
    equip: { weaponType: 'longbow', combatType: 'ranged', req: { ranged: 50 }, range: 9,
      bonuses: { ranged: 64, speed: 4, haste: 4, crit: 3 } },
    recipe: { level: 79, xp: 215, inputs: [['magic_logs', 2], ['saltgrass_fibre', 4], ['beeswax', 1]] },
  },
  {
    id: 'mangrove_orb', name: 'Mangrove orb', icon: '🔮', value: 6400,
    artFrom: ['dragon_orb', 'hue-rotate(120deg) saturate(.82) brightness(.97)'],
    examine: 'Two pearls float inside a green glass orb in a mangrove cradle. Its spells give up some damage and return a little life.',
    equip: { weaponType: 'orb', combatType: 'magic', req: { magic: 60 },
      bonuses: { magic: 34, magicStr: 3, speed: 4, defence: 9, lifesteal: 3 } },
    recipe: { level: 71, xp: 188, inputs: [['glass_orb', 1], ['mangrove_logs', 1], ['pearl', 2], ['rune_bar', 1]] },
  },
  {
    id: 'monsoon_pistol', name: 'Monsoon pistol', icon: '🔫', value: 18500,
    artFrom: ['obsidian_pistol', 'hue-rotate(43deg) saturate(.88) brightness(1.055)'],
    examine: 'A blue-black pistol with a sealed lock and steady teak grip. Its lighter shots favour critical hits.',
    equip: { weaponType: 'pistol', combatType: 'ranged', req: { ranged: 80 }, range: 7, noAmmo: true,
      bonuses: { ranged: 52, speed: 3, crit: 5, critDmg: 5 } },
    recipe: { level: 105, xp: 380, inputs: [['obsidian_bar', 2], ['teak_logs', 1], ['brine_clay', 2]] },
  },
  {
    id: 'kilnheart_censer', name: 'Kilnheart censer', icon: '🏮', value: 27500,
    artFrom: ['orichalcum_censer', 'sepia(.52) hue-rotate(-35deg) saturate(1.08) brightness(.96)'],
    examine: 'A clay-lined censer that still smells of woodsmoke. It makes weaker spells than ordinary orichalcum but builds Faith faster.',
    equip: { weaponType: 'censer', combatType: 'magic', req: { magic: 100 },
      bonuses: { magic: 49, magicStr: 7, speed: 4, prayer: 13, defence: 6 } },
    recipe: { level: 134, xp: 565, inputs: [['orichalcum_bar', 2], ['kaolin', 2], ['damar_resin', 1]] },
  },
  {
    id: 'peranakan_lattice_fan', name: 'Peranakan lattice fan', icon: '🪭', value: 18500,
    artFrom: ['jade_fan', 'hue-rotate(105deg) saturate(.88) brightness(1.025)'],
    examine: 'Jade ribs set with celadon glaze in a shophouse lattice pattern. Its light flicks help you recover life in a crowd.',
    equip: { weaponType: 'fan', combatType: 'dance', req: { agility: 130 }, range: 2,
      bonuses: { dance: 84, speed: 4, crit: 3, lifesteal: 3, mobDmg: 3 } },
    recipe: { level: 164, xp: 720, inputs: [['jade_bar', 1], ['celadon_clay', 2], ['feather', 20]] },
  },
  {
    id: 'rainridge_katana', name: 'Rainridge katana', icon: '⚔️', value: 54000,
    artFrom: ['starmetal_katana', 'hue-rotate(-40deg) saturate(.87) brightness(.98)'],
    examine: 'A katana with a smoky-grey wrapped hilt and a narrow starmetal edge. It trades heavier cuts for extra armour pierce.',
    equip: { weaponType: 'katana', combatType: 'melee', req: { attack: 170 }, range: 2,
      bonuses: { attack: 207, strength: 184, speed: 5, crit: 2, pierce: 7, defence: 10 } },
    recipe: { level: 204, xp: 970, inputs: [['starmetal_bar', 2], ['tembusu_logs', 1], ['colugo_fur', 1]] },
  },
  {
    id: 'starwell_staff', name: 'Starwell staff', icon: '🪄', value: 62000,
    artFrom: ['celestial_staff', 'hue-rotate(34deg) saturate(.90) brightness(1.045)'],
    examine: 'Three skyglass slivers surround the moonstone set in this staff. Its spells hit ordinary monsters harder.',
    equip: { weaponType: 'staff', combatType: 'magic', req: { magic: 220 },
      bonuses: { magic: 101, magicStr: 12, speed: 4, mobDmg: 7, pierce: 3 } },
    recipe: { level: 252, xp: 1580, inputs: [['celestial_crystal', 3], ['starwood_logs', 2], ['moonstone', 1]] },
  },
  {
    id: 'tarnline_casting_rod', name: 'Tarnline casting rod', icon: '🎣', value: 125000,
    artFrom: ['eternal_casting_rod', 'sepia(.28) hue-rotate(106deg) saturate(.72) brightness(1.03)'],
    examine: 'A combat rod of eternal heartwood finished with a net cord lash. The light tip casts farther and gives up some shot power for extra damage against bosses.',
    equip: { weaponType: 'casting_rod', combatType: 'ranged', req: { ranged: 300 }, range: 10, noAmmo: true,
      bonuses: { ranged: 352, speed: 5, haste: 2, bossDmg: 6, pierce: 4 } },
    recipe: { level: 307, xp: 1960, inputs: [['eternal_bar', 2], ['eternal_heartwood', 2], ['weathered_net_cord', 3]] },
  },
];

export const WEAPON_SIDEGRADES = Object.fromEntries(designs.map(({ id, name, icon, value, artFrom, equip, examine }) => [id, {
  name, icon, value, artFrom, examine, sidegrade: true, equip: { slot: 'weapon', ...equip },
}]));

export const WEAPON_SIDEGRADE_RECIPES = designs.map(({ id, recipe }) => ({
  result: id, level: recipe.level, xp: recipe.xp, qty: 1, tool: 'chisel', upgrade: true,
  inputs: recipe.inputs.map(([item, qty]) => ({ id: item, qty })),
}));
