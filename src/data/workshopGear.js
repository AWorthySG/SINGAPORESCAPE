// Shared slot budgets for crafted sidegrades. Boss and market designs
// supply their own perks, materials and wear levels.
export const armour = {
  plate: { skill: 'defence', head: 'helm', body: 'cuirass', legs: 'greaves', hands: 'gauntlets', feet: 'sabatons' },
  leather: { skill: 'defence', head: 'hood', body: 'jerkin', legs: 'breeches', hands: 'scout gloves', feet: 'scout boots' },
  hide: { skill: 'ranged', head: 'coif', body: 'hide vest', legs: 'chaps', hands: 'vambraces', feet: 'hide boots' },
  robes: { skill: 'magic', head: 'diadem', body: 'robes', legs: 'robe skirt', hands: 'spell gloves', feet: 'slippers' },
  dancewear: { skill: 'agility', head: 'headdress', body: 'dance tunic', legs: 'sarong', hands: 'dance cuffs', feet: 'dance shoes' },
};
export const shared = { ring: 'signet ring', cape: 'cape', amulet: 'pendant', shield: 'shield', tome: 'tome', quiver: 'quiver' };
export const icons = { head: '👑', body: '🦺', legs: '👖', hands: '🧤', feet: '🥾', ring: '💍', cape: '🧣', amulet: '📿', shield: '🛡️', tome: '📘', quiver: '🎒' };
const weight = { head: 5, body: 10, legs: 8, hands: 3, feet: 3 };
const round = Math.round;

export function workshopStats(family, slot, level) {
  // Follow the ordinary metal ladder to Eternal, then the gentler rise
  // through Aurora. Family perks are applied together in items.js.
  const m = level <= 300 ? 1.4 + level * 0.13 : 40.4 + (level - 300) * 0.06;
  if (slot === 'shield') return { defence: round(8 * m), hp: round(m * 1.5) };
  if (slot === 'quiver') return { ranged: round(2.7 * m), atkPct: 2 * (1 + Math.floor(level / 60)), haste: 1 + Math.floor(level / 100) };
  if (slot === 'tome') return { magic: round(2.4 * m), magicStr: round(0.35 * m), defence: round(0.7 * m) };
  if (shared[slot]) {
    // Shared accessories use a lower per-style budget than specialist pieces.
    const p = round((1 + m) * ({ ring: 0.6, cape: 0.72, amulet: 1.15 })[slot]);
    return { attack: p, strength: p, dance: p, ranged: round(p * 1.5), magic: p, magicStr: Math.max(1, round(p / 4)) };
  }
  const guard = m * weight[slot];
  const power = m * ({ head: 2, body: 3.5, legs: 2.5, hands: 2.5, feet: 1.75 })[slot];
  switch (family) {
    case 'plate': return { defence: round(guard * 0.9), hp: round(guard * 0.12) };
    case 'hide': return { defence: round(guard * 0.55), ranged: round(power) };
    case 'leather': return { defence: round(guard * 0.6), attack: round(power * 0.4), crit: 1 };
    case 'robes': return { defence: round(guard * 0.4), magic: round(power * 0.9), magicStr: round(power * 0.06) };
    case 'dancewear': return { defence: round(guard * 0.5), dance: round(power * 0.8) };
  }
}

const metals = [
  [15, 'iron'], [30, 'steel'], [50, 'mithril'], [70, 'adamant'], [85, 'rune'], [100, 'obsidian'],
  [130, 'orichalcum'], [160, 'jade'], [200, 'starmetal'], [250, 'celestial'], [300, 'eternal'], [400, 'empyrean'],
];

export function workshopMetal(level) {
  return metals.findLast(([tier]) => tier <= level)[1];
}
