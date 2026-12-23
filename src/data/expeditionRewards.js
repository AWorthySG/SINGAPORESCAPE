// Each route has one design, wearable by every class. The normal and fitted
// pieces share the standard mastery, refinement and per-copy quality rules.
// At least 8 defence gives a visible upgrade at every quality, even after fitting.
const designs = {
  changi: ['Old Changi Hospital', 'Night nurse’s lantern', 'amulet', '🏮', { defence: 8, hp: 8, lifesteal: 2 },
    'A blue flame drifts from ward to ward in a little brass cage.'],
  haw_par: ['Haw Par Villa', 'Tiger court ring', 'ring', '🐯', { defence: 9, crit: 3, critDmg: 6 },
    'An enamel tiger curls its tail around the band. Its jade eyes glint when you tell a lie.'],
  fort: ['Fort Canning Underground Bunker', 'Signal officer’s compass', 'amulet', '🧭', { defence: 11, pierce: 4, bossDmg: 3 },
    'A brass compass on a braided cord. The red needle points to a hidden stair.'],
  macritchie: ['MacRitchie Ancient Sanctuary', 'Reservoir canopy cape', 'cape', '🍃', { defence: 10, hp: 4, haste: 5 },
    'Overlapping leaves spill down the back. A drop of reservoir water seals the clasp.'],
  tekong: ['Pulau Tekong', 'Route march boots', 'feet', '🥾', { defence: 12, hp: 6, mobDmg: 5 },
    'The tread still holds a few grains of sand from the ferry landing.'],
  jurong: ['Jurong Industrial Complex', 'Foundry gauntlets', 'hands', '🧤', { defence: 11, atkPct: 4, magPct: 4 },
    'Copper pistons hiss as the fingers close around a coil of blue light.'],
  buloh: ['Sungei Buloh After Dark', 'Night heron pendant', 'amulet', '🪶', { defence: 8, hp: 5, crit: 3, prayer: 5 },
    'A silver heron stands still above a green pool. The tiniest ripple sets it swaying.'],
  sentosa: ['Sentosa Coastal Fortress', 'Battery captain’s tricorn', 'head', '⚓', { defence: 11, hp: 4, bossDmg: 6 },
    'Gold braid frames a brass anchor. The feather smells of sea salt.'],
  tunnels: ['Abandoned MRT Tunnels', 'Midnight signal cap', 'head', '🚦', { defence: 10, crit: 2, haste: 4 },
    'The little green signal flashes just before a phantom train leaves the platform.'],
  timah: ['Bukit Timah Lost Temple', 'Summit lotus ring', 'ring', '🪷', { defence: 9, hp: 6, aoe: 7 },
    'A pink tourmaline blooms from the petals of a golden lotus.'],
  johor_bahru: ['Johor Bahru', 'Causeway keeper’s ring', 'ring', '💍', { defence: 9, haste: 4, pierce: 4 },
    'A tiny gold star hangs above a bridge of blue glass. Tap it to hear the last bus cross.'],
  melaka: ['Melaka', 'Red Fort mantle', 'cape', '🧣', { defence: 12, hp: 8, bossDmg: 4 },
    'Cream scallops line the brick-red cloth. A miniature of the old Portuguese gate fastens the collar.'],
  george_town: ['George Town', 'Shophouse slippers', 'feet', '🥿', { defence: 8, crit: 3, haste: 3 },
    'Pink peonies bloom across turquoise beadwork. Their petals turn towards the nearest mural.'],
  batam: ['Batam', 'Barelang gauntlets', 'hands', '🧤', { defence: 11, pierce: 6, critDmg: 5 },
    'Orange cables span each blue steel knuckle like the stays of the Barelang bridge.'],
  tanjung_pinang: ['Tanjung Pinang', 'Gonggong pendant', 'amulet', '🐚', { defence: 9, hp: 5, lifesteal: 2, prayer: 4 },
    'A pink pearl rests in the ivory spiral of a sea snail shell. It glows whenever a sampan comes home.'],
  pekanbaru: ['Pekanbaru', 'Siak songket cap', 'head', '👑', { defence: 10, mobDmg: 5, aoe: 6 },
    'Red and gold diamonds run along the folds of a black tanjak. Its golden crest points upriver.'],
};

export const expeditionReward = id => Object.hasOwn(designs, id) ? `expedition_${id}` : null;
const qualities = ['superior', 'epic', 'legendary', 'mythic'];
export const expeditionQuality = tier => Number.isInteger(tier) ? qualities[tier] ?? null : null;

export const EXPEDITION_REWARDS = Object.fromEntries(Object.entries(designs).map(([id, design]) => {
  const [expedition, name, slot, icon, bonuses, detail] = design;
  return [expeditionReward(id), {
    name, icon, sidegrade: true, expedition, value: 1800, equip: { slot, bonuses },
    examine: `${detail} Earn one on your first clear of each difficulty at ${expedition}.`,
  }];
}));
