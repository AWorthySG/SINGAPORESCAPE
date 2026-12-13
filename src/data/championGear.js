import { combatDropChance } from './combatDrops.js';

// Champions roll an accessory independently of ordinary loot. The Defence
// required to wear it also sets the minimum monster level that can drop it.
export const CHAMPION_GEAR_DROP_CHANCE = combatDropChance(0.04);

const BANDS = [
  { slot: 'ring', defenceLevel: 3, power: 4, mobDmg: 5, value: 3200, pieces: [
    ['champion_rattan_ring', 'Rattan guard ring', 'melee', 'A ring woven from rattan around a tiny bronze plate.'],
    ['champion_tailwind_ring', 'Tailwind ring', 'ranged', 'A swept teal feather set in a band of blue enamel.'],
    ['champion_lantern_ring', 'Lantern glow ring', 'magic', 'A little amber lantern glows from a violet setting.'],
  ] },
  { slot: 'amulet', defenceLevel: 45, power: 12, mobDmg: 9, value: 18000, pieces: [
    ['champion_granite_amulet', 'Granite guard amulet', 'melee', 'A carved granite badge with an amber inlay, held on a red cord.'],
    ['champion_kingfisher_amulet', 'Kingfisher amulet', 'ranged', 'A bright blue kingfisher in flight on a fine brass chain.'],
    ['champion_moonpool_amulet', 'Moonpool amulet', 'magic', 'Ripples swirl beneath a milky teal stone framed in silver.'],
  ] },
  { slot: 'cape', defenceLevel: 100, power: 10, mobDmg: 14, value: 75000, pieces: [
    ['champion_stonecrest_cape', 'Stonecrest cape', 'melee', 'A crimson cape embroidered with a pale rocky ridge.'],
    ['champion_monsoon_cape', 'Monsoon cape', 'ranged', 'Curves of wind and rain sweep across soft teal cloth.'],
    ['champion_starlight_cape', 'Starlight cape', 'magic', 'Ivory constellations dot a violet cape with a geometric batik hem.'],
  ] },
];

export const CHAMPION_GEAR = BANDS.flatMap(({ pieces, ...band }) => pieces.map(([id, name, style, examine]) => ({
  id, name, style, examine, minLevel: band.defenceLevel, ...band,
})));

/** The band’s item IDs. Omit the mode to list every possible style reward. */
export function championGearFor(level, mode = null) {
  const band = BANDS.findLast(({ defenceLevel }) => level >= defenceLevel);
  if (!band) return [];
  const style = mode === 'dance' ? 'melee' : mode;
  return band.pieces.filter(([, , st]) => style === null || st === style).map(([id]) => id);
}
