// These designs enter the registry after the family and jewellery passes.
// Each includes all fighting styles at its final base values. The awarded
// copy gets the normal Mythic multiplier once, like any other worn gear.
export const RAID_TREASURE_COST = 12;

function treasure(port, name, slot, icon, power, traits, examine) {
  const bonuses = {
    attack: power, strength: power, ranged: Math.round(1.5 * power),
    magic: power, magicStr: Math.round(power / 4), dance: Math.round(1.5 * power),
    ...traits,
  };
  return {
    name, icon, raidTreasure: port, sidegrade: true, value: 20000,
    equip: { slot, req: { defence: 1000 }, bonuses }, examine,
  };
}

export const RAID_TREASURES = {
  raid_straits_crown: treasure('johor_bahru', 'Crown of the Straits', 'head', '👑', 45,
    { defence: 340, hp: 260, bossDmg: 18, pierce: 14 },
    'An anchor of sea glass rests against blue velvet. Its weight helps you stand firm against bosses.'),
  raid_ember_mantle: treasure('melaka', 'Ember mantle', 'cape', '🧣', 66,
    { defence: 82, critDmg: 26, lifesteal: 5, mobDmg: 18 },
    'The flame on this golden clasp flares with each critical hit. It draws life from your foes.'),
  raid_tidemark_ring: treasure('george_town', 'Tidemark ring', 'ring', '💍', 84,
    { defence: 74, crit: 11, critDmg: 28 },
    'A teal scallop cups a single pearl. Its glint helps you land more frequent, stronger critical hits.'),
  raid_tempest_treads: treasure('batam', 'Tempest treads', 'feet', '🥾', 44,
    { defence: 185, haste: 24, mobDmg: 17, hp: 90 },
    'Lightning crackles across the winged heels. Strike faster and hit ordinary monsters harder.'),
  raid_lantern_charm: treasure('tanjung_pinang', 'Harbour lantern charm', 'amulet', '🏮', 112,
    { defence: 175, hp: 160, prayer: 22, lifesteal: 7 },
    'A guiding light burns behind a jade lattice. Hits restore health and your Faith fills faster.'),
  raid_forge_grips: treasure('pekanbaru', 'Siak forge grips', 'hands', '🧤', 58,
    { defence: 148, pierce: 22, atkPct: 15, magPct: 15 },
    'Brass rivets bind bronze plates to navy leather. Both physical attacks and spells punch through armour.'),
};

const rewards = new Map();
for (const [id, { raidTreasure: port }] of Object.entries(RAID_TREASURES)) {
  rewards.set(port, id);
  rewards.set('village_' + port, id);
}

export function raidTreasureId(place) {
  return rewards.get(typeof place === 'string' ? place : place?.id) ?? null;
}
