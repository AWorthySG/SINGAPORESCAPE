// Shared by the quest cards, accepted class jobs and the ordered list.
import { QUESTS } from '../data/quests.js';
import { classJobLine } from '../game/classquests.js';

const esc = value => String(value ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const names = new Map(QUESTS.map(q => [q.id, q.name]));
export const questName = id => id === 'slayer' ? 'Slayer' : names.get(id) || classJobLine(id)?.name;

export function questFooterHTML(game, quest, details, action = '') {
  let toggle = '';
  if (game.canQueueQuest(quest.id)) {
    const i = game.autoQuestQueue.indexOf(quest.id);
    const label = i < 0 ? `Add ${quest.name} to the quest queue` : `Remove ${quest.name} from position ${i + 1}`;
    toggle = `<button type="button" class="jp-queue-toggle" data-queue-action="${i < 0 ? 'add' : 'remove'}" data-queue-id="${quest.id}"
      data-journal-focus="queue-${quest.id}" aria-pressed="${i >= 0}" aria-label="${esc(label)}" title="${esc(label)}">${i < 0 ? '+ Queue' : `Remove #${i + 1}`}</button>`;
  }
  if (!action && !toggle) return details;
  return `<div class="jp-quest-footer${action && toggle ? ' paired' : ''}">${details}<div class="jp-quest-actions">${action}${toggle}</div></div>`;
}

export function queuePanelHTML(game, open, jobs) {
  const queue = game.autoQuestQueue;
  if (!queue.length) return `<p class="jp-quest-shortcut">${jobs ? 'Take a class job to queue it. ' : ''}Tap <b>+ Queue</b> to plan an order. With no selection, Auto prioritises hand-ins and active quests.</p>`;
  const rows = queue.map((id, i) => {
    const name = questName(id) || 'Loading quest…';
    const guide = game.questGuide(id);
    const blocked = guide.kind === 'none' && guide.text;
    const control = (mode, symbol, label, disabled) => `<button type="button" data-queue-action="${mode}" data-queue-id="${id}"
      aria-label="${esc(label)}" title="${esc(label)}" data-journal-focus="order-${mode}-${id}"${disabled ? ' disabled' : ''}>${symbol}</button>`;
    return `<li><span class="jp-position" aria-hidden="true">${i + 1}</span><span class="jp-queued-title">${esc(name)}
      ${blocked ? `<small>Locked · ${esc(blocked)}</small>` : ''}</span>
      ${control('up', '↑', `Move ${name} up`, i === 0)}
      ${control('down', '↓', `Move ${name} down`, i === queue.length - 1)}
      ${control('remove', '×', `Remove ${name} from the queue`)}</li>`;
  }).join('');
  return `<section class="jp-queue" aria-label="Auto quest order">
    <details${open ? ' open' : ''}><summary data-journal-focus="order">Quest queue <span>${queue.length}</span></summary>
      <ol class="jp-queue-list" aria-label="Quest order">${rows}</ol>
      <p>${game.autoQuestId === 'slayer' ? 'Slayer is running. ' : ''}<b>Go</b> or <b>Set main</b> moves a quest to the front. Auto stops at a locked step or when the list empties.</p>
    </details>
    <button type="button" data-queue-action="clear" data-journal-focus="clear-order" aria-label="Clear quest queue">Clear</button>
  </section>`;
}

// Resolve positions at click time. A quest may have finished while a
// pointer was down and the Journal redraw was waiting for the button-up.
export function wireQuestQueue(ui, root) {
  for (const button of root.querySelectorAll('[data-queue-action]')) button.addEventListener('click', () => {
    const { game } = ui;
    const { queueId: id, queueAction: action } = button.dataset;
    const next = [...game.autoQuestQueue];
    const i = next.indexOf(id);
    const onCard = button.classList.contains('jp-queue-toggle');
    let focus = button.dataset.journalFocus;
    if (action === 'add') {
      if (i >= 0 || !game.canQueueQuest(id)) return;
      next.push(id);
    } else if (action === 'clear') {
      next.length = 0;
      focus = 'auto';
    } else if (i < 0) return;
    else if (action === 'remove') {
      next.splice(i, 1);
      if (!onCard) focus = next.length ? `order-remove-${next[i] || next[i - 1]}` : 'auto';
    } else {
      const j = i + (action === 'up' ? -1 : 1);
      if (j < 0 || j >= next.length) return;
      [next[i], next[j]] = [next[j], next[i]];
      if (j === 0 || j === next.length - 1) focus = `order-${j === 0 ? 'down' : 'up'}-${id}`;
    }
    ui._queueEdit = { focus, top: onCard ? button.getBoundingClientRect().top : null };
    if (game.setAutoQuestQueue(next) === false) ui._queueEdit = null;
  });
}

/** After filtering and the press-hold redraw, keep a card under the finger.
 *  A reorder should scroll just the short list, not the whole side panel. */
export function restoreQueueEdit(ui, panel) {
  const edit = ui._queueEdit;
  if (!edit) return;
  ui._queueEdit = null;
  const target = panel.querySelector(`[data-journal-focus="${edit.focus}"]`);
  if (!target) return;
  target.focus({ preventScroll: true });
  const box = target.getBoundingClientRect();
  if (edit.top !== null) {
    const scroller = panel.closest('.dw-scroll, #panel-body');
    if (scroller) scroller.scrollTop += box.top - edit.top;
  } else {
    const list = target.closest('.jp-queue-list');
    if (!list) return;
    const viewport = list.getBoundingClientRect();
    if (box.top < viewport.top) list.scrollTop += box.top - viewport.top;
    else if (box.bottom > viewport.bottom) list.scrollTop += box.bottom - viewport.bottom;
  }
}
