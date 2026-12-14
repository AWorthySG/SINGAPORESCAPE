// Shared by the Life skills grid, the regular skill guides and the island
// activity panels. Previewing a route or a recipe must never start a job.
import { getItem } from '../data/items.js';
import { SKILL_BY_ID } from '../data/skills.js';
import { makeCap } from '../game/autoprocess.js';
import { canMake, TOOL_NAMES } from '../game/skillguide.js';
import { activeLifeAuto, lifeAutoPlan, startLifeAuto, stopLifeAuto } from '../game/quickbar.js';
import { recipeDetails } from './stationui.js';
import { activityLink } from './lifePlay.js';

const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// Show the first batch's inputs. Make all may continue through several
// recipes and cooking can burn, so a preview can't promise a final yield.
export function lifeDetail(game, skill, plan) {
  const material = (id, n) => `${getItem(id).name} ×${n.toLocaleString('en-GB')}`;
  if (plan.first) {
    const { type, recipe, rawId } = plan.first;
    const first = recipeDetails(game, skill, type, rawId || recipe);
    const n = Math.min(makeCap({}), first.batches);
    const inputs = first.inputs.map(({ id, qty }) => material(id, qty * n));
    return `<strong>${esc(first.label)} · ${n.toLocaleString('en-GB')} ${n === 1 ? 'batch' : 'batches'}</strong>${esc(inputs.join(' · '))}`;
  }
  if (plan.example) {
    const { inputs, tool } = canMake(game, plan.example);
    const missing = inputs.filter((i) => i.bag < i.qty).map((i) => material(i.id, i.qty - i.bag));
    if (!tool) missing.push(TOOL_NAMES[plan.example.tool] || plan.example.tool);
    if (missing.length) return `<strong>For ${esc(getItem(plan.example.output.id).name)}</strong>Bring ${esc(missing.join(' · '))}`;
  }
  return esc(plan.detail || plan.hint);
}

/** Touch players need to see costs before tapping, even without a tooltip. */
export function autoPreviewHTML(game, skill, plan) {
  const detail = lifeDetail(game, skill, plan);
  const hint = esc(plan.hint);
  return (hint && hint !== detail && !detail.startsWith(hint) ? `<span>${hint}</span>` : '') + detail;
}

// A stale Stop button can never start another job or spend resources. A
// second click is needed after a previously blocked skill becomes available.
export const autoIntent = (plan) => plan.active ? 'stop' : plan.blocked ? 'check' : 'start';

export function runAutoControl(ui, skill, intent) {
  const game = ui.game, modal = ui.modal;
  const name = SKILL_BY_ID[skill].name;
  if (intent === 'stop') {
    return stopLifeAuto(game, skill) ? `${name} Auto stopped.` : `${name} Auto is no longer running.`;
  }
  const plan = lifeAutoPlan(game, skill);
  if (plan.active) return `${name} Auto is already running.`;
  if (plan.blocked) return plan.detail || plan.hint;
  if (intent === 'check') return `${name} is ready.`;
  const started = startLifeAuto(game, skill, ui);
  // Firemaking, for example, opens a separate log quantity window.
  if (started && ui.modal === modal) ui.closeModal?.();
  return started ? '' : `Couldn’t start ${name}. Check your supplies and route.`;
}

function controlContent(game, skill, plan, status = '') {
  const intent = autoIntent(plan);
  const state = plan.active ? 'Auto running' : plan.blocked ? 'Auto requirements' : 'Auto';
  const label = plan.active ? 'Stop Auto' : plan.blocked ? 'Check again' : plan.action;
  return `<div class="life-auto-summary"><b>${state}</b><small id="life-auto-preview">${autoPreviewHTML(game, skill, plan)}</small></div>`
    + `<button type="button" class="wm-go" data-life-auto="${intent}" aria-describedby="life-auto-preview">${esc(label)}</button>`
    + `<small class="life-auto-feedback" role="status">${esc(status)}</small>`;
}

export function lifeAutoHTML(game, skill) {
  const plan = lifeAutoPlan(game, skill);
  if (!plan) return '';
  return `<div class="life-auto-guide" data-auto-skill="${esc(skill)}">${controlContent(game, skill, plan)}</div>`;
}

/** Refresh just the control when a job finishes. Leave an open recipe list,
 *  search field, or music selection alone. */
export function bindLifeAuto(ui, body, skill, onStart) {
  const row = body.querySelector?.('.life-auto-guide');
  if (!row) return;
  if (['sailing', 'music', 'textile_arts', 'photography'].includes(skill)) activityLink(ui, row.parentElement, skill, onStart);
  const { game, modal } = ui;
  const refresh = (status) => {
    const focused = row.contains(row.ownerDocument.activeElement);
    row.innerHTML = controlContent(game, skill, lifeAutoPlan(game, skill), status);
    if (focused) row.querySelector('button').focus({ preventScroll: true });
  };
  row.addEventListener('click', (ev) => {
    const button = ev.target.closest?.('[data-life-auto]');
    if (!button) return;
    const intent = button.dataset.lifeAuto;
    if (intent === 'start') onStart?.();
    const message = runAutoControl(ui, skill, intent);
    if (ui.modal === modal && body.contains(row)) refresh(message);
  });
  if (modal) modal.syncLifeAuto = () => {
    if (!body.contains(row)) return;
    const running = row.querySelector('[data-life-auto]')?.dataset.lifeAuto === 'stop';
    if (running !== (activeLifeAuto(game) === skill)) refresh('');
  };
}
