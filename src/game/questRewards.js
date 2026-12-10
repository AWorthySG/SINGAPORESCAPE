import { CLASS_BY_ID } from '../data/classes.js';
import { CLASS_SKILL } from '../data/classPassives.js';
import { SKILL_BY_ID } from '../data/skills.js';
import { getItem } from '../data/items.js';

const number = (value) => value.toLocaleString('en-SG', { maximumFractionDigits: 1 });

export function awardQuestPayout(game, { coins, xp, items }) {
  const gains = [];
  if (coins) {
    game.inventory.add('coins', coins);
    gains.push(`${number(coins)} coins`);
  }
  for (const [id, qty] of items || []) {
    game.inventory.add(id, qty);
    gains.push(`${number(qty)} × ${getItem(id).name}`);
  }
  const style = CLASS_BY_ID[game.jobClass]?.style;
  for (const [key, amount] of Object.entries(xp || {})) {
    const skill = key === 'combat' ? CLASS_SKILL[style] || 'attack' : key;
    const gained = game.skills.addXp(skill, amount);
    if (gained) gains.push(`${number(gained)} ${SKILL_BY_ID[skill].name} XP`);
  }
  game.saveSoon = true;
  return gains.join(', ');
}
