import { formatNumber, shortNumber } from '../core/utils.js';
import { ISLAND_BY_ID, PHOTO_ASSIGNMENTS, islandPhotoArt } from '../data/islandlife.js';
import { levelProgress, maxLevelFor, xpToNext } from '../data/xp.js';
import { windowLabel } from '../data/skillhours.js';
import { islandMarketDay } from '../game/islandlife.js';
import { bestIslandMethod, islandMethods } from '../game/islandxp.js';

export function islandProgressHTML(game, skill) {
  const xp = game.skills.xp[skill] ?? 0, cap = maxLevelFor(skill);
  const remaining = Math.ceil(xpToNext(xp, cap));
  const progress = Math.floor(100 * levelProgress(xp, cap));
  const title = remaining ? `${formatNumber(remaining)} XP to level ${formatNumber(game.skills.level(skill) + 1)}` : 'Maximum level reached';
  const best = bestIslandMethod(game, skill);
  // What an hour of the best practice pays (islandxp.js), as the skill guide's
  // badge does for a tree or rock: said once here, with what it counts.
  const hour = best ? `<p class="modal-hint island-xph-note"><b>≈ ${shortNumber(best.perHour)} XP an hour</b> at ${best.name}, played well at a steady pace`
    + ` (rushing pays no more). Golden hours, ${windowLabel(skill)}, come on top.</p>` : '';
  return `<div class="island-level-progress"><span>${title}</span><progress value="${progress}" max="100" aria-label="${ISLAND_BY_ID[skill].name} level progress"></progress></div>${hour}`;
}

/** " · ≈ 1.2B XP/hr" for one activity's row (islandMethods id), '' for none. */
export function islandHourText(game, skill, id) {
  const m = islandMethods(game, skill).find((row) => row.id === id);
  return m && m.level <= game.skills.level(skill) ? ` · ≈ ${shortNumber(m.perHour)} XP/hr` : '';
}

export function islandMarketHTML(game, currentSkill) {
  const { stops, completed, needed } = islandMarketDay(game);
  const earned = completed >= needed;
  const rows = stops.map(({ skill, task, done }) => {
    const name = ISLAND_BY_ID[skill].name;
    const action = !done && skill !== currentSkill
      ? `<button type="button" class="wm-go" data-island-market="${skill}" aria-label="Open ${name}">Open</button>` : '';
    return `<li><div><b>${name}${done ? ' · Done' : ''}</b><small>${task}</small></div>${action}</li>`;
  }).join('');
  return `<details class="island-market"><summary>Market day <span>${earned ? 'Keepsake earned' : `${completed} of ${needed}`}</span></summary>
    <p>Choose any ${needed} activities to earn a Kampong Glam print for your home album.</p><ul>${rows}</ul></details>`;
}

export function bindIslandMarket(body, openSkill) {
  for (const button of body.querySelectorAll('[data-island-market]')) {
    button.addEventListener('click', () => openSkill(button.dataset.islandMarket));
  }
}

export function islandMarketKeepsake(game) {
  const { completed, needed } = islandMarketDay(game);
  if (completed < needed) return '';
  const art = islandPhotoArt(PHOTO_ASSIGNMENTS.find(({ id }) => id === 'market'));
  return `<figure class="island-print"><img src="${art}" alt=""><figcaption>Market day keepsake</figcaption></figure>`;
}
