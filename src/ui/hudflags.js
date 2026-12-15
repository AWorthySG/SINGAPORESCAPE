// State flags the HUD's stylesheets read. Some HUD rules depend on another
// part of the HUD: the dock steps aside for the open menu, the rows under the
// map step down for a route card, the tracker hides behind the Endless Gate's
// panel. Those rules used to ask with :has(), as in
// #game-root:has(#minimap-panel.collapsed). Chrome then re-checked them, and
// restyled everything under #game-root (some 3,000 elements), whenever
// anything a :has() names changed anywhere inside it: a cooldown's text, a
// class on the boss bar, an auto pill. On a throttled phone in a fight that
// was about a third of the main thread.
//
// So the code that changes one of these states also sets a flag the rules can
// read directly: a class on #game-root (hudFlag) or on <body> (bodyFlag).
// classList.toggle with a force only touches the page when the flag actually
// changes, so calling these from a per-tick redraw costs nothing.
// See docs/DESIGN.md ("State flags instead of :has()").

let root = null;

/** #game-root, looked up once (and again if it is ever replaced). */
function hudRoot() {
  if (!root?.isConnected) root = globalThis.document?.getElementById?.('game-root') || null;
  return root;
}

/** Set (or clear) a state class on #game-root. */
export function hudFlag(name, on) {
  hudRoot()?.classList?.toggle(name, !!on);
}

/** Set (or clear) a state class on <body>. */
export function bodyFlag(name, on) {
  globalThis.document?.body?.classList?.toggle(name, !!on);
}

/** #game-root.low-fx: the low graphics tier, that is Low, Battery saver, or
 *  Automatic once it has stepped down (phonePerformance.js; the same test as
 *  staggerIn in motion.js). The HUD's sheets hold their endless pulses still
 *  under it: each one redraws its piece of the HUD on every frame the screen
 *  shows, whatever rate the world draws at (a boss card's warning pulse
 *  about doubled the drawing work). Called once a tick (compacthud.js). */
export function lowFxFlag(game) {
  hudFlag('low-fx', !!(game?.lowFx || game?.autoRenderStep >= 1));
}

/** The side panel's open, wide, enlarged and full-height states, and which
 *  tab is lit: everything the dock, the map rows and the panel's own colours
 *  read from it. Called wherever those classes change (ui.js, panelsize.js). */
export function panelFlags(panel) {
  if (typeof panel?.classList?.contains !== 'function') return;
  // While a phone's sheet slides shut, its copy (sheetCloseGhost, motion.js)
  // still shows the open sheet just after it: the HUD keeps the open sheet's
  // layout until the copy has gone (it calls this again then), whether or not
  // the panel itself has opened again meanwhile. (Copies stack up behind each
  // other if the sheet is shut again before the last one has gone.)
  const sheets = [panel];
  for (let c = panel.nextElementSibling; c?.classList?.contains?.('sheet-ghost'); c = c.nextElementSibling) sheets.push(c);
  const open = (cls) => sheets.some((p) => !p.classList.contains('collapsed') && (!cls || p.classList.contains(cls)));
  hudFlag('panel-open', open());
  hudFlag('panel-wide', open('wide'));
  hudFlag('panel-big', open('ps-big'));
  hudFlag('panel-full', open('sheet-full'));
  const tab = panel.querySelector?.('#panel-tabs .tab-btn.active')?.dataset?.view || '';
  if (panel.dataset && panel.dataset.activeTab !== tab) panel.dataset.activeTab = tab;
}
