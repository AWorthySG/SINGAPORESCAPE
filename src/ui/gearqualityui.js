import { formatNumber } from '../core/utils.js';
import { getItem } from '../data/items.js';
import { SKILL_BY_ID } from '../data/skills.js';
import { improveQuality, qualityUpgradeOptions } from '../game/gearquality.js';
import { QUALITY, qualityNameHTML } from '../game/loot.js';
import { itemIconSVG } from '../render/icons.js';

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function finishCard(plan, index) {
  const label = QUALITY[plan.to].label;
  const materials = plan.inputs.map(({ id, qty, available }) => `<div${available < qty ? ' class="recipe-missing"' : ''}>
    <dt>${esc(getItem(id).name)}</dt><dd>${formatNumber(available)} in pack · ${formatNumber(qty)} needed</dd></div>`).join('');
  return `<section class="recipe-card"><h4>${label} quality</h4>
    <ul class="recipe-meta"><li${plan.levelReady ? '' : ' class="recipe-missing"'}>${SKILL_BY_ID[plan.skill].name} ${formatNumber(plan.level)}${plan.levelReady ? '' : ' needed'}</li>
    ${plan.tool ? `<li${plan.toolReady ? '' : ' class="recipe-missing"'}>${esc(getItem(plan.tool).name)}${plan.toolReady ? '' : ' needed'}</li>` : ''}</ul>
    <dl class="recipe-materials">${materials}</dl>
    <footer class="recipe-card-actions"><button class="recipe-make" type="button" data-finish="${index}"${plan.ready ? '' : ' disabled'}>Make ${label}</button></footer></section>`;
}

export function openGearQuality(ui, id, quality) {
  const game = ui.game;
  ui.openModal('Improve quality', (body) => {
    const draw = (notice = '') => {
      const options = qualityUpgradeOptions(game, id, quality);
      body.innerHTML = `<div class="feature-intro">${itemIconSVG(id, 52)}<div class="feature-intro-copy"><b>${qualityNameHTML(id, quality, esc)}</b>${quality ? '' : '<div>Plain quality</div>'}</div></div>`
        + '<p class="modal-hint">Spend materials from your pack to raise one copy by one tier. It keeps its mastery, refining and enchantments.</p>'
        + `<p role="status" class="modal-hint"${notice ? '' : ' hidden'}>${esc(notice)}</p>`
        + (options.length ? options.map(finishCard).join('') : '<p class="modal-hint">This copy has reached Mythic quality.</p>');
      for (const button of body.querySelectorAll('[data-finish]')) {
        button.addEventListener('click', () => {
          const next = improveQuality(game, id, quality, Number(button.dataset.finish));
          if (next) quality = next;
          draw(next ? `Improved to ${QUALITY[next].label} quality.` : 'The gear or required materials are no longer available.');
          const nextAction = body.querySelector('[data-finish]:enabled');
          if (nextAction) nextAction.focus();
        });
      }
    };
    draw();
  });
}
