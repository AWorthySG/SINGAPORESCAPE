import { STEP_SHORTCUT } from '../data/keyboard.js';
import { showShortcutHint } from './keyboard.js';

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
}
