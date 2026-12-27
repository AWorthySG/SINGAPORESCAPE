import { TICK_MS } from '../config.js';

export const MANUAL_COMBO_MS = 4800;
const BONUS_SP = 10;

// Reward amounts for a link, finish and boosted finish respectively.
// Timed effects use the same modifier units as the class buff system.
const rewards = {
  power:     ['dmg', 'damage', 6, 14, 21],
  pierce:    ['pierce', 'armour pierce', 8, 16, 24],
  precision: ['crit', 'crit chance', 5, 10, 15],
  haste:     ['haste', 'attack speed', 8, 18, 27],
  leech:     ['lifesteal', 'lifesteal', 2, 4, 6],
  thorns:    ['thorns', 'damage reflected', 12, 24, 36],
  ward:      ['reduce', 'damage reduction', 6, 12, 18],
  evade:     ['dodge', 'dodge chance', 5, 10, 15],
  mend:      [null, 'life', 3, 6, 9],
  focus:     [null, 'SP', 6, 12, 18],
  recycle:   [null, 'opener cooldown', 2, 4, 6],
  special:   [null, 'special energy', 5, 10, 15],
};

export function prize(type, rank) {
  const [stat, label, ...amounts] = rewards[type];
  const amount = amounts[rank], ticks = rank ? 10 : 8;
  const sp = (type === 'focus' ? amount : 0) + (rank === 2 ? BONUS_SP : 0);
  let text = '+' + amount + '% ' + label;
  if (stat) text += ' · ' + ticks * TICK_MS / 1000 + 's';
  if (type === 'recycle') text = '−' + amount * TICK_MS / 1000 + 's ' + label;
  if (sp) text = (type === 'focus' ? '' : text + ' · ') + '+' + sp + ' SP';
  return { type, stat, amount, ticks, sp, text };
}
