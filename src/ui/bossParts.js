import { partPlan, partOutlook, partTotals, choosePart } from '../game/bossParts.js';
import { FOLLOW_MS, FOLLOW_BOOST, OPEN_BOOST, COUNTER_BOOST } from '../game/bossPartRules.js';
import { getItem } from '../data/items.js';
import { itemIconSVG } from '../render/icons.js';
import { setText } from './uifx.js';

const progress = part => Math.floor(100 * part.damage / part.need) + '%';
const seconds = value => value > 0 ? (Math.ceil(value * 10) / 10).toFixed(1) + 's' : '';
const effect = (plan, i) => i === 2 && plan.spent ? 'Attack blocked' : plan.parts[i].effect;
const role = (plan, i) => ['Armour', 'Weapon', plan.boss ? 'Special' : 'Heavy blow'][i];

// Recommend, never retarget. On equal openings keep the player's current aim.
export function partCue(plan, outlook) {
  if (plan.count >= plan.limit) {
    const index = plan.parts.findIndex(part => part.broken);
    return { label: outlook.combo || plan.parts[index].name + ' broken', hint: outlook.comboEffect || effect(plan, index) };
  }
  const target = plan.parts[plan.active];
  let pick = null;
  for (let i = 0; i < plan.parts.length; i++) {
    const { boost } = outlook.parts[i];
    if (plan.parts[i].broken || boost <= 1) continue;
    if (pick == null || boost > outlook.parts[pick].boost || (boost === outlook.parts[pick].boost && i === plan.active)) pick = i;
  }
  if (pick != null) {
    const opening = outlook.parts[pick];
    const all = !target && (opening.boost === FOLLOW_BOOST || opening.boost === COUNTER_BOOST);
    return {
      label: all ? 'Pick a part' : plan.parts[pick].name,
      hint: opening.reason,
      bonus: opening.boost + '×',
      time: seconds(opening.seconds),
    };
  }
  if (target) return { label: 'Aim · ' + target.name, hint: target.effect };
  return { label: plan.count ? 'Choose next part' : 'Tap a part to aim', hint: 'Breaks and rewards' };
}

function makeChooser(ui, bar, npc, plan) {
  const doc = bar.ownerDocument;
  const box = doc.createElement('div');
  box.className = 'boss-parts';
  box.innerHTML = `<div class="part-picks" role="group" aria-label="Target a part">
      ${plan.parts.map(() => `<button type="button">
        <b></b><span class="part-values"><span></span><strong></strong></span>
        <span class="part-track" aria-hidden="true"><i></i></span>
      </button>`).join('')}
    </div>
    <details>
      <summary>
        <span class="part-cue"><b></b><strong></strong></span>
        <span class="part-why"><span></span><time></time></span>
        <span class="part-count"></span>
      </summary>
      <div class="part-list">
        <p class="part-tactic"></p>
        ${plan.parts.map((part, i) => `<button type="button">
          <span class="part-loot" aria-hidden="true">${itemIconSVG(part.item, 32)}</span>
          <span class="part-body">
            <span class="part-line"><b></b><small>${role(plan, i)}</small></span>
            <strong></strong><span class="part-bonus"></span><span class="part-number"></span>
            <span class="part-hint"></span><span class="part-pair"></span>
            <span class="part-prize"></span>
          </span>
        </button>`).join('')}
        <p>Direct hits build break progress. Tap again to stop aiming or switch without losing progress.
          Openings give ${OPEN_BOOST}× progress and manual counters give ${COUNTER_BOOST}×.
          ${plan.limit > 1 ? `After one break, target another part for ${FOLLOW_BOOST}× progress for ${FOLLOW_MS / 1000}s.` : ''}
          Only the strongest progress bonus applies. Collect each broken part’s reward on victory.</p>
      </div>
    </details>`;
  const menu = box.querySelector('details');
  const summary = menu.querySelector('summary');
  const cards = menu.querySelectorAll('button');
  const rows = Array.from(box.querySelectorAll('.part-picks button'), (button, i) => {
    const part = plan.parts[i], card = cards[i], item = getItem(part.item).name;
    setText(button.querySelector('b'), part.name);
    setText(card.querySelector('b'), part.name);
    setText(card.querySelector('.part-prize'), 'Loot · ' + item);
    const select = () => {
      if (ui._battleCardFoe !== npc || partPlan(ui.game, npc) !== plan) return;
      choosePart(ui.game, npc, i);
      menu.open = false;
      button.focus({ preventScroll: true });
      renderBossParts(ui, npc);
    };
    button.addEventListener('click', select);
    card.addEventListener('click', select);
    return {
      button, card, status: button.querySelector('.part-values span'), bonus: button.querySelector('strong'),
      fill: button.querySelector('i'), effect: card.querySelector('strong'), count: card.querySelector('.part-number'),
      hint: card.querySelector('.part-hint'), pair: card.querySelector('.part-pair'), extra: card.querySelector('.part-bonus'),
    };
  });
  menu.addEventListener('keydown', e => {
    if (e.key !== 'Escape' || !menu.open) return;
    e.stopPropagation();
    menu.open = false;
    summary.focus({ preventScroll: true });
  });
  // A ground tap closes the list even on touch browsers where tapping a
  // disclosure does not focus it. The same tap can still choose another part.
  const outside = e => { if (!menu.contains(e.target)) menu.open = false; };
  const detach = () => doc.removeEventListener('pointerdown', outside, true);
  menu.addEventListener('toggle', () => {
    if (menu.open && menu.isConnected && ui._battleCardFoe === npc) {
      doc.addEventListener('pointerdown', outside, true);
      renderBossParts(ui, npc);
    } else detach();
  });
  bar.appendChild(box);
  return {
    plan, rows, menu, summary, label: summary.querySelector('b'), bonus: summary.querySelector('strong'),
    hint: summary.querySelector('.part-why span'), time: summary.querySelector('time'),
    count: summary.querySelector('.part-count'), tactic: menu.querySelector('.part-tactic'),
    remove() { detach(); box.remove(); },
  };
}

function attr(node, name, value) {
  if (node.getAttribute(name) !== value) node.setAttribute(name, value);
}

// Keep native focus, open state and scroll position while the combat HUD
// refreshes. Only replace the buttons when the actual encounter changes.
export function renderBossParts(ui, npc) {
  const bar = ui.el.bossBar;
  if (!bar?.ownerDocument?.createElement || !bar.appendChild) return;
  const plan = partPlan(ui.game, npc);
  if (ui._partChooser && ui._partChooser.plan !== plan) {
    ui._partChooser.remove();
    ui._partChooser = null;
  }
  if (!plan) return;
  const view = ui._partChooser ||= makeChooser(ui, bar, npc, plan);
  const outlook = partOutlook(ui.game, npc, plan);
  const done = plan.count >= plan.limit;
  const otherTarget = ui.game.player.target && ui.game.player.target !== npc;
  const cue = !done && otherTarget && plan.active != null
    ? { label: 'Aim saved', hint: 'Attack ' + npc.name + ' to progress' }
    : partCue(plan, outlook);
  const count = plan.count + '/' + plan.limit;
  const tip = [cue.label, cue.bonus && cue.bonus + ' break progress', cue.hint, cue.time].filter(Boolean).join(' · ');
  setText(view.label, cue.label);
  setText(view.bonus, cue.bonus || '');
  setText(view.hint, cue.hint);
  setText(view.time, cue.time || '');
  setText(view.count, count);
  attr(view.summary, 'data-opening', String(!!cue.bonus));
  attr(view.summary, 'aria-label', `Part details · ${count} broken · ${tip}`);
  attr(view.summary, 'title', tip);
  if (view.menu.open) {
    const follow = outlook.followSeconds > 0 && cue.bonus !== FOLLOW_BOOST + '×'
      ? ` · Follow-up ${FOLLOW_BOOST}× for ${seconds(outlook.followSeconds)}` : '';
    const totals = partTotals(npc);
    const active = totals && [
      totals.pierce && '+' + totals.pierce + ' pierce',
      totals.damage && '+' + totals.damage + '% direct damage',
      totals.reduction && '−' + totals.reduction + '% damage from blows',
    ].filter(Boolean).join(' · ');
    setText(view.tactic, `${count} broken · ${tip}${follow}` + (active ? ' • Active now · ' + active : ''));
  }
  view.rows.forEach((row, i) => {
    const part = plan.parts[i], opening = outlook.parts[i];
    const aimed = plan.active === i, disabled = done || part.broken;
    const bonus = !disabled && opening.boost > 1 ? opening.boost + '×' : '';
    const status = part.broken ? 'Broken' : done ? 'Locked' : progress(part);
    const action = disabled ? status : aimed ? 'Stop aiming' : 'Aim';
    const caption = effect(plan, i);
    const { button, card } = row;
    if (button.disabled !== disabled) button.disabled = disabled;
    attr(button, 'aria-pressed', String(aimed));
    attr(button, 'data-state', part.broken ? 'broken' : done ? 'locked' : bonus ? 'open' : 'ready');
    const detail = [caption, opening.bonus].filter(Boolean).join(' · ');
    attr(button, 'aria-label', [part.name, role(plan, i), status, detail, bonus && bonus + ' break progress'].filter(Boolean).join(' · '));
    attr(button, 'title', `${action} · ${part.name} · ${detail}`);
    setText(row.status, status);
    setText(row.bonus, bonus);
    const fill = progress(part);
    if (row.progress !== fill) {
      row.fill.style.width = fill;
      row.progress = fill;
    }
    if (!view.menu.open) return;
    if (card.disabled !== disabled) card.disabled = disabled;
    attr(card, 'aria-pressed', String(aimed));
    setText(row.effect, caption);
    setText(row.extra, opening.bonus);
    setText(row.count, `${action} · ${part.damage.toLocaleString('en-SG')} / ${part.need.toLocaleString('en-SG')}`);
    setText(row.hint, disabled ? '' : opening.hint);
    setText(row.pair, disabled || !opening.pair ? '' : 'Pair · ' + opening.pair);
  });
}
