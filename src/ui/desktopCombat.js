import { STEP_SHORTCUT } from '../data/keyboard.js';
import { showShortcutHint } from './keyboard.js';
import { COMPANION_COMMANDS, companionOrder } from '../game/mercenary.js';

const orderArt = { focus: 'ui-target', defend: 'skill-defence', aggressive: 'ui-auto-battle', hold: 'ui-cancel' };

export function companionChoices(game) {
  const active = companionOrder(game);
  return `<div class="companion-choices" role="group" aria-label="Companion commands">
    ${COMPANION_COMMANDS.map(order => `<button type="button" data-companion="${order.id}" aria-pressed="${order === active}">
      <img src="assets/icons/${orderArt[order.id]}.webp" width="26" height="26" alt="" draggable="false">
      <strong>${order.name}</strong><span>${order.detail}</span></button>`).join('')}
    </div>`;
}

// A lightweight picker, separate from the raid tracker and the aim controls.
// Opening it keeps combat, movement and any current pillage order running.
function installCompanionOrders(ui, doc, desktop, bar, row) {
  const root = doc.getElementById('game-root'), win = doc.defaultView;
  if (!root) return;
  const toggle = doc.createElement('button'), menu = doc.createElement('div');
  toggle.type = 'button';
  toggle.id = 'companion-order';
  toggle.setAttribute('aria-expanded', 'false');
  toggle.setAttribute('aria-controls', 'companion-picker');
  toggle.setAttribute('aria-keyshortcuts', '`');
  toggle.title = 'Companion commands · Backtick to cycle, Shift + Backtick to go back';
  toggle.innerHTML = '<img src="assets/icons/ability-hire_bodyguards.webp" width="28" height="28" alt="" draggable="false"><span aria-live="polite"></span>';
  const label = toggle.querySelector('span');
  menu.id = 'companion-picker';
  menu.hidden = true;
  menu.innerHTML = '<strong>A-Worthlings &amp; mercenaries</strong>' + companionChoices(ui.game);
  const close = (returnFocus = false) => {
    if (menu.hidden) return;
    menu.hidden = true;
    toggle.setAttribute('aria-expanded', 'false');
    doc.removeEventListener('pointerdown', outside, true);
    doc.removeEventListener('focusin', outside, true);
    win.removeEventListener('keydown', escape, true);
    win.removeEventListener('resize', resized);
    if (returnFocus) toggle.focus({ preventScroll: true });
  };
  const resized = () => close();
  const outside = e => {
    if (!menu.contains(e.target) && !toggle.contains(e.target)) close();
  };
  const escape = e => {
    if (e.key !== 'Escape') return;
    e.preventDefault();
    e.stopPropagation();
    close(true);
  };
  toggle.addEventListener('click', e => {
    if (!menu.hidden) return close();
    if (ui.modal || ui.game.jobClass !== 'merchant' || ui.game.pvpScene) return;
    menu.hidden = false;
    toggle.setAttribute('aria-expanded', 'true');
    // Fit either handedness, including a moved or scaled dock. Only read
    // layout on opening, never while a skill is counting down.
    const rect = toggle.getBoundingClientRect(), frame = root.getBoundingClientRect();
    const x = rect.left - frame.left + (rect.width - menu.offsetWidth) / 2;
    const y = rect.top - frame.top - menu.offsetHeight - 7;
    menu.style.left = Math.max(6, Math.min(x, root.clientWidth - menu.offsetWidth - 6)) + 'px';
    menu.style.top = Math.max(6, Math.min(y >= 6 ? y : rect.bottom - frame.top + 7,
      root.clientHeight - menu.offsetHeight - 6)) + 'px';
    doc.addEventListener('pointerdown', outside, true);
    doc.addEventListener('focusin', outside, true);
    win.addEventListener('keydown', escape, true);
    win.addEventListener('resize', resized);
    if (!e.detail) menu.querySelector('[aria-pressed="true"]').focus({ preventScroll: true });
  });
  menu.addEventListener('click', e => {
    const choice = e.target.closest('[data-companion]');
    if (!choice) return;
    ui.game.setCompanionCommand(choice.dataset.companion);
    close(!e.detail);
  });

  let visible, active;
  function refresh() {
    const show = ui.game.jobClass === 'merchant' && !ui.game.pvpScene;
    if (!menu.hidden && (ui.modal || ui.game.photoMode || ui.game.story?.scene)) close();
    if (visible !== show) {
      visible = show;
      root.classList.toggle('merchant-orders', show);
      if (ui.phoneField?.active) ui.refitTouchLayout?.();
      if (!show) { close(); toggle.remove(); menu.remove(); active = null; return; }
      (desktop.matches ? row : bar).appendChild(toggle);
      root.appendChild(menu);
    }
    if (!show || (active && active.id === ui.game.companionCommand)) return;
    active = companionOrder(ui.game);
    label.textContent = active.name;
    toggle.dataset.order = active.id;
    toggle.setAttribute('aria-label', 'Companions · ' + active.name + '. Change command');
    for (const btn of root.querySelectorAll('[data-companion]')) {
      btn.setAttribute('aria-pressed', String(btn.dataset.companion === active.id));
    }
  }
  ui.refreshCompanionOrders = refresh;
  ui.bus.on('companionCommand', refresh);
  desktop.addEventListener?.('change', () => { visible = undefined; close(); refresh(); });
  refresh();
}

// Move the actual play buttons. The lock, hold timer, dodge cooldown, aim
// preview and skill ring then all use the same state as the touch controls.
export function installDesktopCombat(ui, doc = document) {
  const win = doc.defaultView;
  const desktop = win?.matchMedia?.('(pointer: fine)');
  const bar = doc.getElementById('ability-bar');
  const attack = doc.getElementById('attack-btn'), target = doc.getElementById('target-btn');
  const dodge = doc.getElementById('step-btn'), cancel = doc.getElementById('aim-cancel');
  if (!desktop || !bar || !attack || !target || !dodge || !cancel) return;
  const row = doc.createElement('div');
  row.id = 'desktop-combat';
  row.setAttribute('role', 'group');
  row.setAttribute('aria-label', 'Combat controls');

  // Attack and skills already own Escape through bindAimGesture. Target
  // and Dodge both cancel on lost capture, including a drag off the HUD.
  function escape(e) {
    if (e.key !== 'Escape') return;
    e.preventDefault();
    e.stopPropagation();
    if (captured?.button.hasPointerCapture(captured.id)) captured.button.releasePointerCapture(captured.id);
    clear();
  }
  let captured;
  function clear() {
    captured = null;
    win.removeEventListener('keydown', escape, true);
  }
  row.addEventListener('gotpointercapture', e => {
    if (e.target !== dodge && e.target !== target) return;
    captured = { button: e.target, id: e.pointerId };
    win.addEventListener('keydown', escape, true);
  });
  row.addEventListener('lostpointercapture', clear);

  function mount() {
    if (!desktop.matches) {
      if (!row.isConnected) return;
      clear();
      // Restore the direct children used by touch layout and HUD editing.
      for (const button of [attack, target, dodge]) {
        button.querySelector('.ab-key')?.remove();
        cancel.before(button);
      }
      row.remove();
      return;
    }
    if (row.isConnected) return;
    for (const [button, key] of [[target, 'Tab'], [attack, 'G'], [dodge, STEP_SHORTCUT]]) {
      const badge = doc.createElement('kbd');
      badge.className = 'ab-key';
      badge.setAttribute('aria-hidden', 'true');
      button.appendChild(badge);
      // showShortcutHint refreshes these same keycaps after rebinding.
      showShortcutHint(button, ui.game, key);
      row.appendChild(button);
    }
    bar.appendChild(row);
  }
  desktop.addEventListener?.('change', mount);
  mount();
  installCompanionOrders(ui, doc, desktop, bar, row);
}
