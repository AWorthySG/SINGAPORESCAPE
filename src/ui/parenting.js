import { CARE_ACTIONS, CARE_TICKS, CARE_MATCH_BONUS, PARENTING_MILESTONES } from '../data/parenting.js';
import { TICK_MS } from '../config.js';
import { formatNumber, shortNumber } from '../core/utils.js';
import { xpText } from '../game/skillset.js';
import { previewXpRate } from '../game/playbalance.js';
import { maxLevelFor } from '../data/xp.js';
import { drawBaby } from '../render/baby.js';
import { motionOff } from './motion.js';

const request = {
  bottle: 'A bottle, please!',
  cuddle: 'Can I have a cuddle?',
  play: 'Let’s play peekaboo!',
  story: 'Read me the otter story!',
  nap: 'Time for a little nap…',
};
const bonus = Math.round(CARE_MATCH_BONUS * 100);
const activities = Object.fromEntries(CARE_ACTIONS.map((a) => [a.id, a]));
const pictures = {
  bottle: '<g transform="rotate(32 12 12)"><path d="M8 7q-1-2 2-2V3a2 2 0 0 1 4 0v2q3 0 2 2" fill="#ffc78e"/><rect x="7" y="8" width="10" height="14" rx="3" fill="#fff2cf"/><path d="M7 13q3 2 6 0t4 0V9H7Z" fill="#97dcd4" stroke="none"/><rect x="6" y="6.5" width="12" height="3.6" rx="1.5" fill="#ff977d"/><path d="M13 13h3m-2 3h2m-3 3h3" stroke-width="1"/></g>',
  cuddle: '<path d="M12 21C9 18 2 14 2 8a5.5 5.5 0 0 1 10-3 5.5 5.5 0 0 1 10 3c0 6-7 10-10 13Z" fill="#fc8fa2"/><path d="M5 8q.3-2.4 2.8-2.4" stroke="#ffe1b6" fill="none"/><path d="M7 11q1-2 2 0m6 0q1-2 2 0m-7 2q2 3 4 0" fill="none"/><path d="M4 13q-2-2-3 1 0 3 4 4 5 2 4-1Zm16 0q2-2 3 1 0 3-4 4-5 2-4-1Z" fill="#ffe1a7"/>',
  play: '<circle cx="5" cy="6.5" r="3.6" fill="#bd7e52"/><circle cx="19" cy="6.5" r="3.6" fill="#bd7e52"/><ellipse cx="12" cy="13" rx="9.5" ry="8.5" fill="#e7af69"/><path d="M8 11v1m8-1v1"/><ellipse cx="12" cy="16" rx="5" ry="3.8" fill="#ffdfaa" stroke="none"/><path d="M10.6 14.5h2.8L12 16Z" fill="#272532" stroke-width="1"/><path d="M9 17q1 1.4 3-.5 2 1.9 3 .5" fill="none" stroke-width="1"/>',
  story: '<path d="M1 6h22v14H1Z" fill="#4a8a9b"/><path d="M12 7Q7 3 2 4v13q5-1 10 2 5-3 10-2V4q-5-1-10 3Z" fill="#ffefc7"/><path d="M12 7v12M5 8l4 1m-4 2 4 1m-4 2 2 .5" fill="none" stroke-width="1.1"/><path d="m17 7 1 2 2 .3-1.5 1.6.5 2.1-2-1-2 1 .5-2.1L14 9.3l2-.3Z" fill="#ff926f" stroke-width=".8"/>',
  nap: '<path d="M12 2a10 10 0 1 0 10 11Q9 16 12 2Z" fill="#ffd36d"/><path d="M5 12q1.7 2 3.5 0" fill="none"/><path d="m18 2 1.1 2.9L22 6l-2.9 1.1L18 10l-1.1-2.9L14 6l2.9-1.1Z" fill="#f5a5ae" stroke-width="1"/>',
};
const icon = (id) => `<svg aria-hidden="true" viewBox="0 0 24 24" width="32" height="32" stroke="#283343" stroke-width="1.35" stroke-linejoin="round" stroke-linecap="round">${pictures[id]}</svg>`;
const waitSeconds = (ticks) => Math.ceil(ticks * TICK_MS / 1000);

export function parentingHTML(game) {
  const care = game.parenting;
  return `<section class="nursery" aria-label="Care for your baby A-Worthling">
    <div class="nursery-scene">
      <canvas width="196" height="196" aria-hidden="true"></canvas>
      <div><small data-stage></small>
        <div role="status" aria-atomic="true"><b data-request></b><p data-response></p></div>
      </div>
    </div>
    <div class="nursery-time"><span data-timing></span><progress aria-label="Time until next care" max="${CARE_TICKS}" value="${CARE_TICKS - care.cooldown}"></progress></div>
    <div class="nursery-actions" role="group" aria-label="Choose a care activity">
      ${CARE_ACTIONS.map(({ id, name }) => `<button type="button" data-care="${id}">
        ${icon(id)}<b>${name}</b><small></small><span>+${bonus}%</span>
      </button>`).join('')}
    </div>
    <div class="nursery-toggles">
      <button type="button" data-nursery="auto" role="switch" aria-label="Auto-care">Auto-care <b></b></button>
      <button type="button" data-nursery="visible" role="switch" aria-label="Show baby on map">Show baby on map <b></b></button>
    </div>
    <p class="nursery-tip"><b data-care-rate></b> Auto-care follows each request while you play. Hiding your baby only changes the map. No supplies needed.</p>
    <details><summary>Care journal <small data-total></small></summary>
      <p class="nursery-tip">Actions include the request bonus where marked. XP/min averages the full routine with current bonuses and Focus.</p>
      <ul>${CARE_ACTIONS.map((a) => `<li><b>${a.name} <span data-count="${a.id}"></span></b>${a.detail}</li>`).join('')}</ul>
    </details>
    <details><summary>Milestones <small data-progress></small></summary>
      <ul>${PARENTING_MILESTONES.map((m) => `<li data-level="${m.level}"><b>${formatNumber(m.level)} · ${m.name}</b>${m.detail}</li>`).join('')}</ul>
    </details>
  </section>`;
}

// The normal game tick updates only the countdown. The five buttons stay
// mounted so keyboard focus and the scroll position survive automatic care.
export function mountParenting(ui, body, onProgress) {
  const { game } = ui, care = game.parenting;
  const panel = body.querySelector('.nursery');
  const get = (selector) => panel.querySelector(selector);
  const canvas = get('canvas'), ctx = canvas.getContext('2d');
  const meter = get('progress'), timing = get('[data-timing]');
  const buttons = [...panel.querySelectorAll('[data-care]')];
  const switches = [...panel.querySelectorAll('[data-nursery]')];
  let xp = game.skills.xp.parenting, lvl = game.skills.level('parenting');
  let lastState, ticks, total;
  const update = () => {
    if (panel.parentNode !== body) return;
    const currentXp = game.skills.xp.parenting, level = game.skills.level('parenting');
    const ready = game.player.alive && !care.cooldown;
    const factor = previewXpRate(game, 'parenting', 1);
    const stamp = [care.total, currentXp, care.need, care.auto, care.visible, ready, game.player.alive, factor].join('|');
    if (ticks !== care.cooldown || stamp !== lastState) {
      ticks = care.cooldown;
      meter.value = CARE_TICKS - ticks;
      timing.textContent = !game.player.alive ? 'Waiting for respawn'
        : !ticks ? 'Ready for care' : `${care.auto ? 'Auto-care' : 'Ready'} in ${waitSeconds(ticks)}s`;
    }
    if (lastState === stamp) return;
    lastState = stamp;
    if (xp !== currentXp) onProgress(lvl !== level);
    const gained = currentXp - xp;
    xp = currentXp;
    lvl = level;
    if (total !== care.total) {
      const action = activities[care.last];
      const newCare = total != null;
      total = care.total;
      get('[data-response]').textContent = action
        ? action.response + (newCare && gained > 0 ? ` +${xpText(gained)} XP` : '')
        : activities[care.need].detail;
      get('[data-request]').textContent = request[care.need];
      get('[data-total]').textContent = `${formatNumber(total)} ${total === 1 ? 'activity' : 'activities'}`;
      if (ctx) {
        const calm = motionOff(game, true);
        ctx.clearRect(0, 0, 196, 196);
        drawBaby(ctx, 98, 98, { need: care.need, last: care.last, lastMatched: care.lastMatched, cooldown: care.cooldown,
          size: 184, time: game.playMs, calm });
        if (newCare && !calm) canvas.animate?.([{ transform: 'translateY(0)' }, { transform: 'translateY(-6px) rotate(5deg)' }, { transform: 'translateY(0)' }], { duration: 380 });
      }
    }
    const milestone = care.milestone;
    get('[data-care-rate]').textContent = level >= maxLevelFor('parenting') ? 'XP capped.'
      : `Auto-care ≈ ${shortNumber(Math.round(care.autoXpPerMinute() * factor))} XP/min.`;
    get('[data-stage]').textContent = `Baby A-Worthling · ${milestone.name}`;
    get('[data-progress]').textContent = `${PARENTING_MILESTONES.indexOf(milestone) + 1} of ${PARENTING_MILESTONES.length}`;
    for (const row of panel.querySelectorAll('[data-level]')) {
      row.classList.toggle('reached', Number(row.dataset.level) <= level);
      if (Number(row.dataset.level) === milestone.level) row.setAttribute('aria-current', 'step');
      else row.removeAttribute('aria-current');
    }
    for (const button of buttons) {
      const id = button.dataset.care, match = id === care.need, amount = Math.round(care.xpFor(id));
      const action = activities[id];
      button.setAttribute('aria-disabled', String(!ready));
      button.classList.toggle('requested', match);
      button.title = `${action.detail} ${xpText(amount)} XP${match ? ' including the request bonus' : ''}.`;
      button.setAttribute('aria-label', `${action.name}, ${xpText(amount)} XP${match ? ', requested' : ''}`);
      button.querySelector('small').textContent = `${shortNumber(amount)} XP`;
      get(`[data-count="${id}"]`).textContent = `× ${formatNumber(care.counts[id])}`;
    }
    for (const button of switches) {
      const on = care[button.dataset.nursery];
      button.setAttribute('aria-checked', String(on));
      button.querySelector('b').textContent = on ? 'On' : 'Off';
    }
  };
  panel.addEventListener('click', (e) => {
    const button = e.target.closest('button');
    if (!button || button.getAttribute('aria-disabled') === 'true') return;
    if (button.dataset.care) care.care(button.dataset.care);
    else if (button.dataset.nursery === 'visible') care.setVisible(!care.visible);
    else if (button.dataset.nursery === 'auto') care.setAuto(!care.auto);
  });
  ui.modal.refreshParenting = update;
  update();
}
