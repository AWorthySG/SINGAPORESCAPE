import { CLASS_BY_ID } from '../data/classes.js';
import { equipmentPower } from '../data/dropEquipment.js';
import { getItem } from '../data/items.js';
import { getNpc } from '../data/npcs.js';
import { SKILL_BY_ID } from '../data/skills.js';
import { TROPHY_CLEARS_PER_CREDIT } from '../game/bossexchange.js';
import { STAT_LABELS, gearStatValue } from '../game/gear.js';
import { signatureBonuses, signatureSteps } from '../game/signaturetiers.js';
import { signatureBosses, signaturePlan, upgradeSignature } from '../game/signatureupgrade.js';
import { itemIconSVG } from '../render/icons.js';

const esc = s => String(s).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const row = (name, value, missing) => `<div${missing ? ' class="recipe-missing"' : ''}><dt>${name}</dt><dd>${value}</dd></div>`;

function statGains(id, current, next) {
  const from = signatureBonuses(id, current?.level);
  const to = signatureBonuses(id, next.level);
  return Object.entries(STAT_LABELS).filter(([k]) => to[k] > (from[k] || 0))
    .map(([k, label]) => row(label, `${gearStatValue(k, from[k] || 0)} → ${gearStatValue(k, to[k])}`)).join('');
}

export function openSignatureUpgrade(ui, id) {
  const game = ui.game, item = getItem(id);
  const steps = signatureSteps(id);
  const credit = boss => game.trophyExchange?.[boss]?.credit ?? 0;
  const bosses = [...signatureBosses(id)].sort((a, b) => credit(b) - credit(a));
  let boss = bosses[0];
  ui.openModal('Upgrade signature', body => {
    const draw = (notice = '') => {
      const plan = signaturePlan(game, id, boss);
      if (!plan) return;
      const { current, next, ready } = plan;
      const tier = current ? `${current.name} · Lv ${current.level}` : `Original · Tier ${equipmentPower(id)}`;
      const currentIndex = current ? steps.indexOf(current) + 1 : 0;
      body.innerHTML = `<div class="feature-intro">${itemIconSVG(id, 52)}
        <div class="feature-intro-copy"><b>${esc(item.name)}</b><div>${tier} · ${currentIndex}/${steps.length} upgrades</div></div></div>
        <p role="status" class="modal-hint"${notice ? '' : ' hidden'}>${esc(notice)}</p>`;
      if (!next) {
        body.insertAdjacentHTML('beforeend', '<p class="modal-hint">Fully upgraded. All your copies of this design have reached Aurora.</p>');
        return;
      }
      const levels = plan.levels.map(({ skill, value }) => row(skill === 'combat' ? 'Combat' :
        skill === 'attack' ? 'Melee' : SKILL_BY_ID[skill].name, `${value} / ${next.level}`, value < next.level)).join('');
      const picker = bosses.length > 1
        ? `<label>Spend credit from <select data-lair>${bosses.map(b => `<option value="${b}"${b === boss ? ' selected' : ''}>${esc(getNpc(b).name)} · ${esc(getNpc(b).country || 'Singapore')} (${credit(b)})</option>`).join('')}</select></label>`
        : '';
      const blocked = !plan.owned ? 'Equip this weapon or bring it in your bag.' :
        !plan.ownClass ? `Only a ${CLASS_BY_ID[plan.classId].name} can upgrade this signature.` : '';
      const left = TROPHY_CLEARS_PER_CREDIT - (game.trophyExchange?.[boss]?.huntClears || 0);
      const bossName = esc(getNpc(boss).name);
      const material = esc(getItem(next.material).name);
      body.insertAdjacentHTML('beforeend', `<section class="recipe-card signature-step">
        <h4>${next.name} · Lv ${next.level}</h4>
        <dl class="recipe-materials">${statGains(id, current, next)}</dl>
        <h4>Requirements</h4>
        <dl class="recipe-materials">${levels}
          ${row(`${itemIconSVG(next.material, 24)} ${material}`, `${plan.materials} / 1`, !plan.materials)}
          ${row(bossName + ' credit', `${plan.credit} / 1`, !plan.credit)}</dl>
        ${picker}
        ${!plan.credit ? `<p>Trade a spare trophy in the Collection log or earn ${left} more lair clear${left === 1 ? '' : 's'} against ${bossName}. A scaled rematch at twice the boss level counts for three.</p>` : ''}
        ${blocked ? `<p class="recipe-missing">${esc(blocked)}</p>` : ''}
        <p>This spends 1 ${material} and 1 credit from your ${bossName} Trophy Exchange balance.</p>
        <footer class="recipe-card-actions"><button type="button" data-upgrade class="recipe-make"${ready ? '' : ' disabled'}>Upgrade to ${next.name}</button></footer>
      </section>
      <p class="modal-hint">Every upgrade succeeds. All copies of this design on this character share the new base stats, including fitted copies. Each keeps its abilities, quality, mastery, refinement and enchantments.</p>
      <details class="gear-help"><summary>Remaining tiers</summary><p>${steps.slice(currentIndex).map(s => `${s.name} (${s.level})`).join(' → ')}</p></details>`);
      body.querySelector('[data-lair]')?.addEventListener('change', e => {
        boss = e.target.value;
        draw();
        body.querySelector('[data-lair]')?.focus();
      });
      body.querySelector('[data-upgrade]').addEventListener('click', e => {
        e.currentTarget.disabled = true;
        const ok = upgradeSignature(game, id, boss, next.level);
        draw(ok ? `Upgraded to ${next.name}. You have ${credit(boss)} credits left for ${getNpc(boss).name}.` : 'Your gear or supplies changed. Review the requirements and try again.');
      });
    };
    draw();
  });
}
