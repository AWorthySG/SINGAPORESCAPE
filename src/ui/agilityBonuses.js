import { extraStrikeBonus, extraStrikeText, sumPerks } from '../data/perks.js';
import { CRIT_MULT, MEGA_CRIT_MULT, critChance, critMultiplier, danceEvade, levelBonuses } from '../game/combat.js';

// Speed methods return percentage points. Combat chances are fractions.
const percent = value => `${+value.toFixed(2)}%`;
const chance = value => percent(100 * Math.min(1, value));

// Only the Agility track belongs here. The Stats tab adds equipment,
// Defence, class passives, other buffs and the current weapon.
function danceBonuses(game, level) {
  const perks = sumPerks(['agility'], () => level);
  const evade = danceEvade(level, game.player.danceStyle);
  const crit = critChance(level) + (perks.crit || 0);
  const mult = tier => `×${+critMultiplier(tier, crit).toFixed(2)}`;
  // Evasion and perk dodge roll separately. Heavy blows halve each roll.
  const dodge = scale => chance(1 - (1 - evade * scale) * (1 - (perks.dodge || 0) * scale));
  const parts = [
    `+${levelBonuses({ agility: level }).dance} Dance`,
    `${percent(100 * crit)} critical chance${crit >= 1 ? ` (every hit crits, ${mult(CRIT_MULT)} normal, ${mult(MEGA_CRIT_MULT)} mega)` : ''}`,
    `${dodge(1)} dodge (${dodge(0.5)} vs heavy blows)`,
  ];
  if (perks.dmg) parts.push(`+${percent(perks.dmg * 100)} damage`);
  if (perks.boss) parts.push(`+${percent(perks.boss * 100)} boss and champion damage`);
  if (perks.splash) parts.push(`${chance(perks.splash)} chance to hit another foe`);
  if (perks.extra) parts.push(perks.extra >= 1 ? extraStrikeText(extraStrikeBonus(perks.extra), 'dance') : `${chance(perks.extra)} extra hit chance`);
  if (perks.stun) parts.push(`${chance(perks.stun)} stun chance`);
  return parts.join(' · ');
}

/** The same readings go on the card and in its hover or long-press tip. */
export function agilityBonusHTML(game, tip = false) {
  const level = game.skills.agility;
  const move = percent(game.agilitySpeed());
  const attack = percent(game.agilityAttackSpeed());
  // The guide already scales each crossing. Compare the same obstacle at
  // level 1 so the multiplier is independent of XP rates and Golden Hours.
  const crossing = +(game.agilityXpScale(level) / game.agilityXpScale(1)).toFixed(2);
  const dance = game.skills.agilityOnly() ? danceBonuses(game, level) : '';
  const line = (name, value, cls) => tip
    ? `<br>${name} <b>${value}</b>`
    : `<span class="${cls}"><span>${name}</span> <b>${value}</b></span>`;
  return line('Movement speed', `+${move}`, 'agility-speed')
    + line('Attack and casting speed', `+${attack}`, 'agility-speed')
    + line('Obstacle XP vs level 1', `${crossing}×`, 'agility-course')
    + (dance ? `${tip ? '<br>' : ''}<span class="agility-dance"><b>Dance only</b> · ${dance}</span>` : '');
}
