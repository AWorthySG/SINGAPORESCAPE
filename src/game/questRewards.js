import { CLASS_BY_ID } from '../data/classes.js';
import { CLASS_SKILL } from '../data/classPassives.js';
import { SKILL_BY_ID } from '../data/skills.js';
import { getItem } from '../data/items.js';
import { xpText } from './skillset.js';

const number = (value) => value.toLocaleString('en-SG', { maximumFractionDigits: 1 });

/** Resolve a payout for the current class without earning XP or using rested
 * time. Keep these amounts in the units accepted by Skills.addXp. */
export function questXp(game, payout) {
  const combat = CLASS_SKILL[CLASS_BY_ID[game.jobClass]?.style] || 'attack';
  const xp = {};
  for (const [key, amount] of Object.entries(payout.xp || {})) {
    const skill = key === 'combat' ? combat : key;
    xp[skill] = (xp[skill] || 0) + amount;
  }
  return xp;
}

export function awardQuestPayout(game, payout) {
  const { coins, items } = payout;
  const gains = [];
  if (coins) {
    game.inventory.add('coins', coins);
    gains.push(`${number(coins)} coins`);
  }
  for (const [id, qty] of items || []) {
    game.inventory.add(id, qty);
    gains.push(`${number(qty)} × ${getItem(id).name}`);
  }
  for (const [skill, amount] of Object.entries(questXp(game, payout))) {
    const gained = game.skills.addXp(skill, amount);
    if (gained) gains.push(`+${xpText(gained)} ${SKILL_BY_ID[skill].name} XP`);
  }
  game.saveSoon = true;
  return gains.join(', ');
}
