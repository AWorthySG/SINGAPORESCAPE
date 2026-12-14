// UI motion: the small, shared moves that make the windows and HUD feel
// finished. Every one is a visual extra laid over a state change that has
// already happened (a window is shut, a sheet folded, a node of a dialogue
// drawn), so nothing here ever delays input or what the game and the tests
// see. Only transform and opacity move (bar a dialogue's height, eased once per
// answer), each effect cleans up after itself, and none runs a timer while
// idle.
//
// Off when there is no page (the headless tests), when the browser or
// Settings > Reduce motion asks for stillness, and, for the costlier extras
// (such as the sheet's slide away), in low graphics.
//
// The durations match the CSS motion tokens (--dur-1/2/3 in styles/compact.css).
import { requestGameFrame, setGameTimeout } from '../core/loop-controller.js';
import { motionReduced, copyCanvases } from './uifx.js';

export const DUR = { fast: 120, med: 180, slow: 260 };
/** Curves as the CSS has them (--ease-std / --ease-pop / --ease-exit). */
export const EASE = {
  std: 'cubic-bezier(.2, .8, .3, 1)',
  pop: 'cubic-bezier(.2, .9, .3, 1.25)',
  exit: 'cubic-bezier(.4, 0, 1, 1)',
};
/** At most this many rows of a window rise in one after another. */
export const STAGGER_MAX = 10;
export const STAGGER_STEP_MS = 22;

const hasDom = () => typeof document !== 'undefined' && !!document.body;

/** True when the extras should stay still. `costly`: also in low graphics. */
export function motionOff(game, costly = false) {
  if (!hasDom() || game?.reduceMotion || motionReduced()) return true;
  return costly && !!game?.lowFx;
}

/** iPhones only show a button's pressed (:active) look when something on the
 *  page listens for touches; one passive listener on the page turns every
 *  press state in the stylesheets on (it never blocks a scroll). */
export function installPressStates() {
  if (!hasDom() || document._pressStates) return;
  document._pressStates = true;
  document.addEventListener('touchstart', () => {}, { passive: true });
}

/** Run `mutate` (which redraws `el`'s contents) and ease `el`'s height from
 *  its old size to the new one, so a bottom sheet or a window whose contents
 *  change (the next line of a dialogue) glides rather than jumping. The
 *  contents are already final; only the box's height moves, briefly. */
export function easeHeight(el, mutate, game) {
  // On a phone the sheet already has a viewport limit. Measuring it twice
  // and animating height would lay out the entire item list on every frame.
  // Leave the transition to the composited page swap below.
  if (motionOff(game, true) || game?.desktopDisplay === null || !el?.getBoundingClientRect || typeof el.animate !== 'function') {
    el?._easeAnim?.cancel();
    mutate();
    return;
  }
  // The window still sliding or popping open: let that play, just redraw.
  if (!el._easeAnim && el.getAnimations?.().some((a) => a.playState === 'running')) { mutate(); return; }
  const from = el.getBoundingClientRect().height;
  el._easeAnim?.cancel();
  el._easeAnim = null;
  mutate();
  const to = el.getBoundingClientRect().height;
  if (!from || !to || Math.abs(to - from) < 6) return;
  const animation = el.animate([{ height: `${from}px`, overflow: 'hidden' }, { height: `${to}px`, overflow: 'hidden' }],
    { duration: DUR.med, easing: EASE.std });
  el._easeAnim = animation;
  animation.onfinish = animation.oncancel = () => { if (el._easeAnim === animation) el._easeAnim = null; };
}

const entrances = new WeakMap();

/** Start the new page at readable opacity. Side-panel tabs follow their order;
 *  modal contents rise a little inside the existing window. */
export function swapIn(el, game, direction = 0, touch = false) {
  entrances.get(el)?.cancel();
  entrances.delete(el);
  if (motionOff(game) || typeof el?.animate !== 'function') return;
  const phone = touch || game?.desktopDisplay === null;
  const transform = direction ? `translateX(${Math.sign(direction) * (phone ? 10 : 6)}px)` : 'translateY(4px)';
  const animation = el.animate([{ opacity: phone ? .88 : .72, transform }, { opacity: 1, transform: 'none' }],
    { duration: direction || phone ? DUR.fast : DUR.med, easing: EASE.std });
  entrances.set(el, animation);
  animation.onfinish = animation.oncancel = () => { if (entrances.get(el) === animation) entrances.delete(el); };
}

/** Settle a newly worn icon in its slot. The button and its markers stay put. */
export function equipIn(icon, game) {
  if (motionOff(game) || typeof icon?.animate !== 'function') return;
  icon.animate([{ opacity: .72, transform: 'translateY(-3px) scale(.91)' },
    { opacity: 1, transform: 'scale(1.07)', offset: .6 }, { opacity: 1, transform: 'none' }],
    { duration: DUR.med, easing: EASE.std });
}

/** The first rows of a window that has just opened rise in one after another.
 *  Only on opening: a redraw while it is open (a bank deposit) shows at once. */
export function staggerIn(container, game) {
  if (motionOff(game) || !container?.children) return;
  if (game?.desktopDisplay === null || game?.lowFx || game?.autoRenderStep >= 1) {
    // One short transition for the visible sheet, including long banks and
    // skills lists. Rapid taps cancel it through the usual swap handler.
    swapIn(container, game);
    return;
  }
  [...container.children].slice(0, STAGGER_MAX).forEach((row, i) => {
    if (typeof row.animate !== 'function') return;
    row.animate([{ opacity: .75, transform: 'translateY(4px)' }, { opacity: 1, transform: 'none' }],
      { duration: DUR.med, delay: i * STAGGER_STEP_MS, easing: EASE.std, fill: 'backwards' });
  });
}

/** Restart a one-shot CSS animation class on `el` (a bag tab that just took
 *  loot, an XP counter that just went up). The class comes off when it ends. */
export function bump(el, cls = 'ui-bump', game) {
  if (motionOff(game) || !el?.classList) return;
  // A hop that has ended has already taken its class off (below), so adding it
  // starts the animation. Reading the layout back to restart one (offsetWidth)
  // made the browser lay out and restyle the whole HUD mid-script on every XP
  // gain; only a hop still playing is restarted, in place.
  if (el.classList.contains(cls)) {
    const live = el.getAnimations?.().filter((a) => /^uiBump/.test(a.animationName || '')) || [];
    if (live.length) { for (const a of live) a.currentTime = 0; return; }
    el.classList.remove(cls);
    void el.offsetWidth;   // (ended, not yet tidied: start the same class again)
  }
  el.classList.add(cls);
  if (!el._bumpEnd) {
    el._bumpEnd = (e) => { if (e.target === el && /^uiBump/.test(e.animationName || '')) el.classList.remove('ui-bump', 'ui-bump-big'); };
    el.addEventListener('animationend', el._bumpEnd);
  }
}

/** A copy of `el` left where it was, playing `cls` (an exit) and removing
 *  itself: the real element has already gone or changed. The copy keeps the
 *  ids inside it (so its own styles apply) but sits after the real element,
 *  so lookups by id still find the real one first; it takes no taps.
 *  `onDone` runs once the copy has gone. */
export function exitGhost(el, cls, { game, costly = false, prune, onDone } = {}) {
  if (motionOff(game, costly) || !el?.isConnected || typeof el.cloneNode !== 'function') return null;
  const ghost = el.cloneNode(!prune);
  if (prune) for (const c of el.children) if (!prune(c)) ghost.appendChild(c.cloneNode(true));
  ghost.classList.add('ui-ghost', cls);
  ghost.setAttribute('aria-hidden', 'true');
  ghost.inert = true;
  el.after(ghost);
  const done = () => { if (!ghost.isConnected) return; ghost.remove(); onDone?.(); };
  ghost.addEventListener('animationend', (e) => { if (e.target === ghost) done(); });
  setGameTimeout(done, DUR.slow + 200);   // in case the animation never runs
  return ghost;
}

/** Phones: the side panel's sheet slides back down (or out to the right on
 *  a phone on its side) when folded, as the windows' sheets do, instead of
 *  vanishing. The panel is already folded; a copy of the open sheet (just the
 *  showing view, not the hidden ones) plays the exit. `top`: where the body
 *  is scrolled, when the caller knows (WindowMemory.panelTop). `onDone` runs
 *  once the copy has gone. */
export function sheetCloseGhost(panel, game, top = null, onDone = null) {
  if (!panel || typeof matchMedia !== 'function') return null;
  const side = matchMedia('(pointer: coarse) and (orientation: landscape) and (max-height: 500px)').matches;
  if (!side && !matchMedia('(pointer: coarse) and (orientation: portrait)').matches) return null;
  // Copy the panel as it was open: put its open classes back on the copy.
  const ghost = exitGhost(panel, 'sheet-ghost', { game, costly: true, prune: (c) => c.id === 'panel-body', onDone });
  if (!ghost) return null;
  ghost.classList.remove('collapsed');
  const body = panel.querySelector?.('#panel-body');
  if (body) {
    const copy = body.cloneNode(false);
    for (const v of body.children) if (!v.classList?.contains('hidden')) { const c = v.cloneNode(true); copyCanvases(v, c); copy.appendChild(c); }
    // The body sits in its grid row; keep it in order among the copy's children.
    const at = [...panel.children].indexOf(body);
    ghost.insertBefore(copy, ghost.children[at] || null);
    // Scrolled to where the sheet was, just before the frame is drawn: reading
    // and setting scrollTop here made the browser lay out the page with the
    // copy in it, then again once the panel had folded.
    const st = top ?? body.scrollTop;
    if (st && typeof requestAnimationFrame === 'function') requestGameFrame(() => { copy.scrollTop = st; });
    else if (st) copy.scrollTop = st;
  }
  // Let go part-way down a drag: it carries on from there (the slide's start
  // is the copy's own position).
  const d = panel._dragD || 0;
  if (d > 0) ghost.style.transform = side ? `translateX(${d}px)` : `translateY(${d}px)`;
  return ghost;
}
