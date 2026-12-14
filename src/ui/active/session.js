import { clearGameTimer, gameNow, setGameTimeout } from '../../core/loop-controller.js';
import { itemIconSVG } from '../../render/icons.js';
import { ITEMS } from '../../data/items.js';

export const esc = value => String(value ?? '').replace(/[&<>"']/g, c =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const tones = new Set(['good', 'bad', 'gold', 'selected']);
function choiceMarkup(raw, index) {
  const choice = typeof raw === 'string' ? { label: raw } : raw;
  const { label, detail, icon, disabled, tone } = choice;
  return `<button type="button" class="lp-pick ${tones.has(tone) ? 'lp-' + tone : ''}" data-pick="${index}"
    ${index < 9 ? 'aria-keyshortcuts="' + (index + 1) + '"' : ''} ${disabled ? 'disabled' : ''}>
    ${icon ? `<span aria-hidden="true">${icon}</span>` : ''}
    <span>${esc(label)}${detail ? `<small>${esc(detail)}</small>` : ''}</span>
    ${index < 9 ? `<kbd>${index + 1}</kbd>` : ''}</button>`;
}

// Exactly one live step. In particular a previous audio cue or captured
// pointer can't submit a choice on the next card or after a window change.
export function runSession(ui, root, skill, start, complete, onHide) {
  const { game, modal } = ui, model = game.lifePlay, doc = root.ownerDocument;
  const mode = model.mode(skill), controller = new AbortController();
  const signal = controller.signal;
  const timers = new Set();
  let step, pick;
  const clear = () => {
    step?.abort();
    for (const timer of timers) clearGameTimer(timer);
    timers.clear();
    pick = null;
  };
  const leave = () => { clear(); controller.abort(); };
  modal.leaveLifePlay = leave;
  const current = () => !signal.aborted && ui.modal === modal && !doc.hidden;
  const rand = () => Math.random();
  const ctx = {
    skill, game, mode, level: game.skills.level(skill), root, signal, esc, rand, now: gameNow,
    pick: a => a[Math.floor(rand() * a.length)],
    shuffle(array) {
      const a = array.slice();
      for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(rand() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
      }
      return a;
    },
    icon: (id, size = 32) => Object.hasOwn(ITEMS, id) ? itemIconSVG(id, size) : '',
    get stepSignal() { return step.signal; },
    get data() { return model.entries[skill].data; },
    remember(patch) { if (current()) model.remember(skill, patch); },
    after(ms, task) {
      if (!current() || !step || step.signal.aborted) return;
      const owner = step;
      const timer = setGameTimeout(() => {
        timers.delete(timer);
        if (current() && step === owner && !owner.signal.aborted) task();
      }, ms);
      timers.add(timer);
    },
    finish(score, summary, record) {
      if (!current()) return;
      leave();
      const result = model.finish(skill, mode, score, record);
      if (result) complete(result, summary, record);
    },
    show({ title, prompt, scene, options = [], columns = 2, status, progress }, onPick) {
      if (!current()) return;
      const focused = root.contains(doc.activeElement);
      clear();
      step = new AbortController();
      const owner = step;
      const cols = Math.max(1, Math.min(4, Math.floor(columns) || 2, options.length));
      root.innerHTML = `<div class="lp-instructions" aria-live="polite" aria-atomic="true">
          <h3>${esc(title)}</h3><p>${esc(prompt)}</p></div>
        ${Number.isFinite(progress) ? `<progress value="${Math.max(0, Math.min(1, progress))}" max="1" aria-label="Round progress"></progress>` : ''}
        ${scene ? `<div class="lp-scene">${scene}</div>` : ''}
        ${status ? `<div class="lp-status" role="status">${esc(status)}</div>` : ''}
        <div class="lp-picks" style="--lp-cols:${cols}" data-cols="${cols}">${options.map(choiceMarkup).join('')}</div>`;
      pick = index => {
        if (current() && step === owner && !owner.signal.aborted && options[index] != null && !options[index].disabled) onPick(index);
      };
      root.querySelector('.lp-picks').addEventListener('click', e => {
        const button = e.target.closest('[data-pick]');
        if (button && !button.disabled) pick?.(+button.dataset.pick);
      }, { signal: step.signal });
      if (focused || doc.activeElement === doc.body) root.querySelector('.lp-pick:enabled')?.focus({ preventScroll: true });
    },
  };
  doc.addEventListener('keydown', e => {
    if (!current() || e.repeat || e.ctrlKey || e.altKey || e.metaKey || e.shiftKey ||
        e.target.closest?.('textarea,input,select,[contenteditable]') || !/^[1-9]$/.test(e.key)) return;
    e.preventDefault();
    e.stopPropagation();
    pick?.(Number(e.key) - 1);
  }, { capture: true, signal });
  doc.addEventListener('visibilitychange', () => {
    if (!doc.hidden) return;
    leave();
    // No work in a hidden tab. Returning shows a restart button. The
    // surrounding world, training schedule and earned bonuses are untouched.
    if (ui.modal === modal) onHide();
  }, { signal });
  if (doc.hidden) { leave(); onHide(); return; }
  start(ctx);
}
