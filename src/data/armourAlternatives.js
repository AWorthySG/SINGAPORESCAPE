// Armour sold or made alongside the standard tiers. Each piece trades one
// part of a matching tier's stat line for a different use in combat.
export const ARMOUR_SIDEGRADES = {
  harbour_watch_helm: {
    name: 'Harbour watch helm', icon: '🛡️', value: 680, sidegrade: true,
    artFrom: ['mithril_full_helm', 'sepia(.3) hue-rotate(12deg) saturate(.72) brightness(1.08)'],
    examine: 'A harbour watch helm with a padded liner. The liner adds Hitpoints, but the shell is thinner than a mithril full helm.',
    equip: { slot: 'head', req: { defence: 20 }, bonuses: { defence: 15, hp: 8 } },
  },
  changi_netters_vest: {
    name: 'Changi netter’s vest', icon: '🦺', value: 400, sidegrade: true,
    artFrom: ['studded_body', 'sepia(.26) hue-rotate(134deg) saturate(.62) brightness(.96)'],
    examine: 'Bronze eyelets hold two layers of hide together. The extra hide adds Defence and leaves a little less room to draw a bow.',
    equip: { slot: 'body', req: { ranged: 20, defence: 20 }, bonuses: { ranged: 7, defence: 13 } },
  },
  mangrove_scout_boots: {
    name: 'Mangrove scout boots', icon: '🥾', value: 760, sidegrade: true,
    artFrom: ['rune_scout_boots', 'sepia(.6) hue-rotate(31deg) saturate(.72) brightness(.85)'],
    examine: 'A split sole grips wet roots and lets you pivot quickly. Thinner leather gives up some Defence for a higher chance to crit.',
    equip: { slot: 'feet', req: { defence: 40 }, bonuses: { defence: 9, attack: 3, crit: 3 } },
  },
  ubin_wool_robe_bottom: {
    name: 'Ubin wool robe bottom', icon: '👖', value: 4200, sidegrade: true,
    artFrom: ['mystic_bottom', 'hue-rotate(-26deg) saturate(.62) brightness(1.14)'],
    examine: 'An Ubin wool lining gives these robes extra Defence and Hitpoints. It dampens some of the original spell power.',
    equip: { slot: 'legs', req: { magic: 55, defence: 35 }, bonuses: { magic: 7, defence: 5, hp: 10 } },
  },
  sea_glass_bangles: {
    name: 'Sea glass bangles', icon: '🎀', value: 1270, sidegrade: true,
    artFrom: ['golden_bangles', 'hue-rotate(100deg) saturate(.72) brightness(1.13)'],
    examine: 'Sentosa sea glass rings softly against gold. These bangles trade some Dance power and Defence for a higher chance to crit.',
    equip: { slot: 'hands', req: { agility: 60 }, bonuses: { dance: 9, defence: 3, crit: 3 } },
  },
  mandai_scout_hood: {
    name: 'Mandai scout hood', icon: '🧥', value: 12500, sidegrade: true,
    artFrom: ['orichalcum_scout_hood', 'hue-rotate(-27deg) saturate(1.12) brightness(.91)'],
    examine: 'A garnet clasp fastens a soft crocodile-hide hood. The lining adds Hitpoints in place of some Attack and Defence.',
    equip: { slot: 'head', req: { defence: 115 }, bonuses: { defence: 39, attack: 11, crit: 1, hp: 16 } },
  },
  southern_reef_coif: {
    name: 'Southern reef coif', icon: '🦺', value: 11600, sidegrade: true,
    artFrom: ['starhide_coif', 'sepia(.44) hue-rotate(-34deg) saturate(.86) brightness(1.03)'],
    examine: 'Dragon coral beads steady a shot against ordinary monsters. This coif has less Ranged power and Defence than starhide.',
    equip: { slot: 'head', req: { ranged: 120, defence: 80 }, bonuses: { ranged: 22, defence: 18, mobDmg: 3 } },
  },
  tuas_foundry_cuirass: {
    name: 'Tuas foundry cuirass', icon: '🛡️', value: 120000, sidegrade: true,
    artFrom: ['orichalcum_platebody', 'grayscale(.42) brightness(.86) contrast(1.08)'],
    examine: 'Orichalcum ribs reinforce a thick foundry chest piece. It adds Hitpoints to survive heavy blows, with less Defence than jade plate.',
    equip: { slot: 'body', req: { defence: 130 }, bonuses: { defence: 195, hp: 32 } },
  },
};

// Choose these pieces at a crafting table, like other special gear recipes.
export const ARMOUR_SIDEGRADE_RECIPES = [
  { result: 'changi_netters_vest', level: 28, xp: 70, upgrade: true,
    inputs: [{ id: 'lizard_skin', qty: 4 }, { id: 'bronze_bar', qty: 2 }] },
  { result: 'mangrove_scout_boots', level: 44, xp: 120, upgrade: true,
    inputs: [{ id: 'lizard_skin', qty: 4 }, { id: 'mithril_bar', qty: 2 }] },
  { result: 'ubin_wool_robe_bottom', level: 58, xp: 155, upgrade: true,
    inputs: [{ id: 'wool', qty: 5 }, { id: 'rattan_fibre', qty: 3 }, { id: 'silver_bar', qty: 1 }] },
  { result: 'sea_glass_bangles', level: 62, xp: 180, tool: 'chisel', upgrade: true,
    inputs: [{ id: 'gold_bar', qty: 2 }, { id: 'sea_glass', qty: 8 }] },
  { result: 'mandai_scout_hood', level: 124, xp: 455, tool: 'chisel', upgrade: true,
    inputs: [{ id: 'croc_hide', qty: 4 }, { id: 'polished_mandai_garnet', qty: 2 }, { id: 'orichalcum_bar', qty: 1 }] },
  { result: 'southern_reef_coif', level: 126, xp: 470, tool: 'chisel', upgrade: true,
    inputs: [{ id: 'croc_hide', qty: 4 }, { id: 'dragon_coral', qty: 5 }, { id: 'obsidian_bar', qty: 1 }] },
  { result: 'tuas_foundry_cuirass', level: 140, xp: 530, upgrade: true,
    inputs: [{ id: 'orichalcum_bar', qty: 4 }, { id: 'croc_hide', qty: 2 }] },
];

export const ARMOUR_SIDEGRADE_STOCK = {
  general: [{ id: 'harbour_watch_helm', qty: 4 }],
};
