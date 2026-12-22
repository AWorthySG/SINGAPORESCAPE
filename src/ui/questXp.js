import { SKILL_BY_ID } from '../data/skills.js';
import { maxXpFor } from '../data/xp.js';
import { previewXpRate } from '../game/playbalance.js';
import { questXp } from '../game/questRewards.js';
import { xpText } from '../game/skillset.js';
import { skillIconSVG } from '../render/icons.js';

// Keep this read-only. Calling skills.timeMult would mark a tick as earned
// XP and use up rested time just for looking at the Journal.
function preview(game, skill, amount) {
  const { skills, gathering } = game;
  const timed = previewXpRate(game, skill, amount) * (gathering?.xpMult?.(skill) ?? 1);
  const room = maxXpFor(skill, skills) - skills.xp[skill];
  return Math.max(0, Math.min(room, timed));
}

/** Class jobs already account for level, family and quiz rates in pay.xp.
 *  All other rewards start as listed XP, resolved to the player's class. */
export function questXpHTML(game, payout, job = null) {
  const { skills } = game;
  const entries = job
    ? [[job.combat, payout.xp[job.combat] || 0], [job.life, payout.xp[job.life] || 0]]
    : Object.entries(questXp(game, payout)).map(([id, amount]) => [id, skills.xpAtLevel(id, amount)]);
  const combat = [], life = [];
  for (const [id, amount] of entries) {
    const skill = SKILL_BY_ID[id];
    const group = skill.group === 'combat' || (id === 'agility' && skills.agilityOnly()) ? combat : life;
    const gain = preview(game, id, amount);
    const text = gain > 0 ? `+${xpText(gain)} ${skill.name} XP` : `${skill.name} · Max level`;
    group.push(`<span class="jp-xp-skill">${skillIconSVG(id, 22)}${text}</span>`);
  }
  const row = (label, group) => group.length ? `<div class="jp-xp-row"><b>${label}</b><div>${group.join('')}</div></div>` : '';
  return `<div class="jp-xp" role="group" aria-label="XP if completed now" title="Based on your current levels and active bonuses">${row('Combat', combat)}${row('Life skills', life)}</div>`;
}
