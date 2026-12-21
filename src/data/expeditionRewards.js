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
