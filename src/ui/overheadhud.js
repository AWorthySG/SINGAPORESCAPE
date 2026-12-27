import { requestGameFrame } from '../core/loop-controller.js';
import { afterLayout } from './noticelane.js';

const BLOCKERS = [
  '#hp-bar', '#skill-points', '#companion-order', '#quick-actions', '#manual-combo', '#boss-bar', '#quest-tracker', '#wave-hud', '#minimap-panel', '#minimap-dock', '#region-label',
  '#phone-mode', '#phone-route', '#phone-pocket', '#battle-react', '#hud-abilities', '#aim-cancel', '#chatbox', '#sidepanel', '#panel-menu', '#quickbar', '#quick-slot', '#notice-lane .nl-card',
  '#combat-resources .orb', '#adrenaline', '#ability-buttons button', '#auto-seg', '#auto-pause',
  '#xp-hud', '#attack-btn', '#target-btn', '#step-btn', '#interact-btn', '#joystick', '#hud-supplies',
].join(',');
// These hosts can add or replace whole controls during play. Changes inside
// counters, health bars and cooldowns only matter if they resize a control.
const HOSTS = '#centre-hud,#ability-bar,#ability-buttons,#combat-resources,#notice-lane,#minimap-panel,#minimap-dock';
const PAD = 3;

/** Keep a snapshot of the touch HUD in CSS pixels relative to the world canvas. */
export function installOverheadHud(ui) {
  const root = document.getElementById('game-root');
  const canvas = document.getElementById('game-canvas');
  const touch = ui._touchLayout;
  if (!root || !canvas || !touch) return;

  let pending = false, changed = true, rebuild = true, blockers = [];
  const watched = new Set();
  const sizes = typeof ResizeObserver === 'function' ? new ResizeObserver(() => { changed = true; }) : null;
  const watch = typeof MutationObserver === 'function' ? new MutationObserver(records => {
    for (const r of records) {
      if (r.type === 'childList') rebuild = changed = true;
      else if (r.oldValue !== r.target.getAttribute(r.attributeName)) changed = true;
    }
  }) : null;

  const disconnect = () => {
    sizes?.disconnect();
    watch?.disconnect();
    watched.clear();
    blockers = [];
  };
  // A notice card or a fight's skill buttons coming and going rebuilds the
  // list a few times a minute. Only the elements that are new start being
  // watched and only those that have gone stop: watching all forty or so
  // afresh each time also made the size watcher report every one of them
  // again. (Watching an element twice changes nothing, and one that has left
  // the page reports nothing more.)
  const connect = () => {
    rebuild = false;
    blockers = root.querySelectorAll(BLOCKERS);
    const hosts = new Set([root, ...root.querySelectorAll(HOSTS)]);
    const live = new Set([...hosts, ...blockers, document.body, document.documentElement]);
    for (const el of watched) if (!live.has(el)) { sizes?.unobserve(el); watched.delete(el); }
    for (const el of live) {
      if (!el || watched.has(el)) continue;
      watched.add(el);
      sizes?.observe(el);
      // Individual buttons frequently change cooldown styling. Their size
      // and their host's layout mode already capture moves and visibility.
      if (!el.id && !hosts.has(el) && el !== document.body && el !== document.documentElement) continue;
      const attributeFilter = ['class', 'hidden', 'data-hud-mode'];
      if (el === root || el === document.documentElement || el.id === 'notice-lane' ||
          el.id === 'sidepanel' || el.id === 'joystick') attributeFilter.push('style');
      watch?.observe(el, { childList: hosts.has(el), attributeFilter, attributeOldValue: true });
    }
  };
  const measure = () => {
    pending = false;
    changed = false;
    if (!touch.matches) { ui.game.overheadHud = null; return; }
    const origin = canvas.getBoundingClientRect();
    const boxes = [];
    for (const element of blockers) {
      if (element.id === 'region-label' && !element.closest('#minimap-panel.collapsed')) continue;
      if (element.classList.contains('he-tucked') ||
          (element.id === 'minimap-dock' && element.parentElement?.classList.contains('he-tucked'))) continue;
      if (element.id === 'sidepanel' && element.classList.contains('collapsed')) continue;
      if (element.id === 'xp-hud' && element.classList.contains('idle')) continue;
      const r = element.getBoundingClientRect();
      if (!r.width || !r.height || r.right <= origin.left || r.left >= origin.right || r.bottom <= origin.top || r.top >= origin.bottom) continue;
      const style = getComputedStyle(element);
      if (style.visibility === 'hidden' || +style.opacity < 0.1) continue;
      boxes.push({ left: r.left - origin.left - PAD, right: r.right - origin.left + PAD,
        top: r.top - origin.top - PAD, bottom: r.bottom - origin.top + PAD });
    }
    ui.game.overheadHud = boxes;
    // The 3D fitter reads CSS pixel coordinates, with y/end instead of
    // top/bottom. Translate the snapshot only when the HUD actually moves.
    ui.phoneLabelBounds = ui.phoneField?.active
      ? boxes.map(b => ({ left: b.left, right: b.right, y: b.top, end: b.bottom, hud: true })) : null;
  };
  const schedule = () => {
    if (pending || !touch.matches || (!changed && !rebuild && watch && sizes)) return;
    if (rebuild || !watch) connect();
    pending = true;
    // (measure only reads: after layout it runs before the notice lane, or
    // anything else waiting there, moves a box, so its reads stay free.)
    if (!afterLayout(measure)) requestGameFrame(measure);
  };

  const again = () => { changed = true; schedule(); };
  const settled = e => { if (watched.has(e.target)) again(); };
  const mode = () => {
    if (!touch.matches) {
      disconnect();
      ui.game.overheadHud = null;
      ui.phoneLabelBounds = null;
      return;
    }
    rebuild = true;
    again();
  };
  ui.game.bus.on('tick', schedule);
  touch.addEventListener?.('change', mode);
  window.addEventListener('resize', again);
  root.addEventListener('transitionend', settled);
  root.addEventListener('animationend', settled);
  // Re-read after a tap opens or folds a panel, even with reduced motion.
  root.addEventListener('pointerup', e => { if (touch.matches && e.target !== canvas) again(); });
  mode();
}
