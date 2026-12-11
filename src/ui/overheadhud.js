import { requestGameFrame } from '../core/loop-controller.js';
import { afterLayout } from './noticelane.js';

const BLOCKERS = [
  '#hp-bar', '#boss-bar', '#quest-tracker', '#wave-hud', '#minimap-panel', '#minimap-dock', '#minimap-panel.collapsed #region-label',
  '#chatbox', '#sidepanel:not(.collapsed)', '#panel-menu', '#quickbar', '#quick-slot', '#notice-lane .nl-card',
  '#combat-resources .orb', '#adrenaline', '#ability-buttons button', '#auto-seg', '#auto-pause',
  '#xp-hud:not(.idle)', '#attack-btn', '#target-btn', '#interact-btn', '#joystick',
].join(',');
const PAD = 3;

/** Keep a snapshot of the touch HUD in CSS pixels relative to the world canvas. */
export function installOverheadHud(ui) {
  const root = document.getElementById('game-root');
  const canvas = document.getElementById('game-canvas');
  const touch = ui._touchLayout;
  if (!root || !canvas || !touch) return;

  // The HUD only moves when the page changes (or the window does, or a
  // transition or animation ends): a tick with no change since the last
  // measure keeps the boxes it has, rather than reading thirty elements'
  // places again (a forced look at the layout, every 0.6 s).
  let pending = false, changed = true;
  if (typeof MutationObserver === 'function') {
    const watch = new MutationObserver(() => { changed = true; });
    watch.observe(root, { subtree: true, childList: true, attributes: true, characterData: true });
    // (Classes on <body> and <html> move the HUD too: a boss fight, text size.)
    for (const el of [document.body, document.documentElement]) if (el && el !== root) watch.observe(el, { attributes: true });
  }
  const measure = () => {
    pending = false;
    changed = false;
    if (!touch.matches) { ui.game.overheadHud = null; return; }
    const origin = canvas.getBoundingClientRect();
    const boxes = [];
    for (const element of root.querySelectorAll(BLOCKERS)) {
      const r = element.getBoundingClientRect();
      if (!r.width || !r.height || r.right <= origin.left || r.left >= origin.right || r.bottom <= origin.top || r.top >= origin.bottom) continue;
      const style = getComputedStyle(element);
      if (style.visibility === 'hidden' || +style.opacity < 0.1) continue;
      boxes.push({ left: r.left - origin.left - PAD, right: r.right - origin.left + PAD,
        top: r.top - origin.top - PAD, bottom: r.bottom - origin.top + PAD });
    }
    ui.game.overheadHud = boxes;
  };
  const schedule = (e) => {
    if (e) changed = true;   // a resize, a transition's end, a touch: look again
    if (pending || !changed) return;
    pending = true;
    if (!afterLayout(measure)) requestGameFrame(measure);
  };

  ui.game.bus.on('tick', () => schedule());
  const again = () => schedule(true);
  touch.addEventListener?.('change', again);
  window.addEventListener('resize', again);
  root.addEventListener('transitionend', again);
  root.addEventListener('animationend', again);
  root.addEventListener('pointerup', again);
  schedule();
}
