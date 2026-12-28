import { TICK_MS } from '../config.js';
import { shortcutLabel } from '../data/keyboard.js';
import { MANUAL_COMBO_MS, comboGuide } from '../game/manualCombos.js';
import { abilityIconHTML } from '../render/icons.js';

const escape = value => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const key = (game, skill) => shortcutLabel(game.shortcutBindings, skill.key);

function skillName(game, skill, showLevel = false) {
  const binding = key(game, skill);
  const level = showLevel && skill.unlock > 1 ? ` <small>Lv ${skill.unlock}</small>` : '';
  return `<span class="mc-skill"><span aria-hidden="true">${abilityIconHTML(skill.id, 28)}</span>`
    + `<span>${binding ? `<kbd>${escape(binding)}</kbd> ` : ''}${escape(skill.name)}${level}</span></span>`;
}

// The Combat tab and class browser use the same diagrams, including skills
// still to unlock. Each branch shows the full payout for meeting its condition.
export function manualComboGuide(game, cls) {
  if (!cls?.id) return '';
  const rows = comboGuide(game, cls.id);
  if (!rows.length) return '';
  const seconds = MANUAL_COMBO_MS / 1000;
  const style = cls.id === game.jobClass && game.combatMode && game.combatMode() !== cls.style
    ? `<p><b>Equip a ${cls.style} weapon</b> to use this class’s combos.</p>` : '';
  const finish = option => `<div class="mc-branch">
    ${skillName(game, option.skill, true)}
    <b>${escape(option.name)}</b>
    <span>${escape(option.reward)}</span>
    <div class="mc-boost"><strong>${escape(option.condition)}</strong> → ${escape(option.bonus)}</div>
  </div>`;
  const route = row => `<section class="mc-route">
    <div class="mc-pair">${skillName(game, row.opener, true)}<span aria-hidden="true">→</span>${skillName(game, row.link, true)}</div>
    <div class="mc-earned">After both · ${escape(row.reward)}</div>
    <div class="mc-forks">${row.finishes.map(finish).join('')}</div>
  </section>`;
  return `<details class="mc-guide"><summary class="mc-toggle">Class combos <span>${rows.reduce((n, r) => n + r.finishes.length, 0)} finishes</span></summary>
    <p>Use the first two skills in order, then choose one finish. Each step gives you <b>${seconds}s</b> to fire the next skill. Meet the condition when your last skill fires for a stronger effect and <b>10 extra SP</b>.</p>
    <p><b>Auto Battle</b> can start these combos or follow your lead against monsters. Set Skills to <b>Use them</b>, set Class combos to <b>Auto</b> and enable each step. It tries for boosted finishes when the conditions are met. Survival and specialisation combos come first.</p>
    <p>A boosted finish can open a different pair. Follow the lit skills to keep chaining. Release a boosted finish within two seconds of the second skill for a perfect finish and a short extra bonus.</p>
    ${style}${rows.map(route).join('')}
    <p>Choose <b>Manual</b> to control each combo step while Auto Battle keeps attacking. Passives, your recovery skill and armour skills stay outside the combo.</p>
  </details>`;
}

export function comboOption(cue, ab) {
  return cue?.options.find(option => option.skill.id === ab.id);
}

export function manualComboTip(game, ab, cue) {
  const option = comboOption(cue, ab);
  if (option) return `<br><b>${escape(option.name || 'Continue combo')}</b> · ${escape(option.reward)}`
    + (option.condition ? `<br>${escape(option.condition)} → ${escape(option.bonus)}` : '');
  if (!game.jobClass || ab.key === 'V' || ab.setSkill) return '';
  const links = comboGuide(game).filter(row => row.opener.id === ab.id)
    .map(row => escape(row.link.name));
  return links.length ? `<br><b>Class combo</b> · Follow with ${links.join(' or ')} within ${MANUAL_COMBO_MS / 1000}s.` : '';
}

function availability(game, ab) {
  if (game.queuedAbility?.id === ab.id) return 'Queued';
  if (game.armedAbility === ab.id) return 'Armed';
  const left = game.abilityCd[ab.id] * TICK_MS;
  if (left > 0) return game.abilityQueueCandidate(ab) ? 'Queue now' : `${Math.ceil(left / 1000)}s cooldown`;
  if (game.canAffordAbility(ab)) return '';
  return game.skillPoints < game.abilityTiming(ab).sp ? 'Low SP' : game.lifeCostBlocked(ab) ? 'Low HP' : 'Low coins';
}

// Keep the timer out of live announcements. Repaint icons only when the
// choices, their conditions or their availability change.
export function paintManualCombo(root, game, cue) {
  if (!root) return;
  if (!cue || game.casting) {
    if (!root.hidden) root.hidden = true;
    return;
  }
  if (root.hidden) root.hidden = false;
  const { stage, options, ms, label, reward, boosted } = cue;
  const finished = stage === 'finish', done = finished && !options.length;
  const states = options.map(({ skill }) => availability(game, skill));
  const sig = [stage, label, reward, boosted, ...states,
    ...options.map(o => [o.skill.id, key(game, o.skill), o.boosted, o.name, o.reward].join('/'))].join('|');
  if (root._cue !== sig) {
    root._cue = sig;
    root.dataset.step = finished && !done ? 'chain' : stage;
    const status = done ? (boosted ? 'Boosted finish' : 'Combo complete')
      : finished ? 'Chain on' : stage === 'link' ? '2/3' : '1/3';
    const heading = [status, label, reward].filter(Boolean).map(escape).join(' · ');
    const art = finished && cue.skill ? abilityIconHTML(cue.skill.id, 28) : '';
    const choices = options.map((option, i) => {
      const { skill, boosted, bonus, reward, condition } = option;
      return `<span class="mc-option${states[i] ? ' mc-wait' : ''}">
        ${skillName(game, skill)}
        <span class="mc-pay">${states[i] ? escape(states[i]) + ' · ' : ''}${escape(boosted ? bonus : reward)}</span>
        ${condition ? `<span class="mc-if">${boosted ? '✓ ' : 'Boost · '}${escape(condition)}</span>` : ''}
      </span>`;
    });
    root.innerHTML = `<div class="mc-head">${art}<b role="status">${heading}</b>${done ? '' : '<time></time>'}</div>`
      + (choices.length ? `<div class="mc-choices">${choices.join('')}</div>` : '')
      + (done ? '' : '<div class="mc-track" aria-hidden="true"><i></i></div>');
    root._timer = root.querySelector('time');
    root._fill = root.querySelector('.mc-track i');
  }
  if (done) return;
  const time = (Math.ceil(ms / 100) / 10).toFixed(1) + 's';
  if (root._timer.textContent !== time) {
    root._timer.textContent = time;
    root._fill.style.transform = `scaleX(${Math.min(1, ms / MANUAL_COMBO_MS)})`;
  }
}
