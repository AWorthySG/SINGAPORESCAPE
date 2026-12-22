// Reuse the installed app's canvas, decoded art, live controls and audio graph.
// Only the gameplay model is rebuilt, so an attack, drop or crafting callback
// from before handoff cannot be replayed against the new inventory.
const retained = [
  'bus', 'camera', 'ui', 'input', 'audio', 'ownsDeviceSave', 'deviceProfile',
  'desktopDisplay', 'computerControls', 'phoneCombatCamera', 'maxSmoothness', 'highRefresh', 'manualBatteryLimit',
  'graphicsProfile', 'performanceStats', 'performanceMemory', 'desktopEco',
  'autoAway', 'backgroundEnabled', 'keepScreenOn', 'touchControls', 'packSummary',
  'packWorker', 'packPartMs', 'prioritisePackRegion', 'experimentalWebGPU',
  'worldFrameTarget', 'preparedIsland', 'sharedIsland', 'battleRecord',
];

export function captureWorldListeners(game) {
  return new Map(Array.from(game.bus.listeners, ([event, handlers]) => [event, new Set(handlers)]));
}

export function restoreWorld(game, island, simulation) {
  const ui = game.ui;
  const previousWorld = game.world;
  const scroll = document.getElementById('panel-body');
  const y = scroll?.scrollTop;
  const map = ui.modal?.kind === 'worldmap';
  const target = ui._mapViewport?.target;
  const mapMode = ui._mapMode;
  const life = ui.modal?.title === 'Life skills';
  ui.closeModal();
  ui.hideContextMenu?.();
  ui._bagSelection = null;
  // Gameplay objects register on construction. Preserve later subscribers
  // (HUD, input, audio, renderer) exactly once, in their original order.
  const external = game.bus.listeners;
  for (const [name, callbacks] of simulation) {
    for (const fn of callbacks) external.get(name)?.delete(fn);
  }
  const saved = {};
  game.battleRecord?.reset?.();
  for (const key of retained) if (Object.hasOwn(game, key)) saved[key] = game[key];
  for (const key of Object.keys(game)) if (key !== 'bus') delete game[key];
  game.bus.listeners = new Map();
  game._createWorld({ layout: 'singapore', island });
  const next = captureWorldListeners(game);
  Object.assign(game, saved);
  ui.rebindMapWorld?.(previousWorld);
  game.preparedIsland = !!island;
  for (const [name, callbacks] of external) for (const fn of callbacks) game.bus.on(name, fn);
  game.start();
  if (!game.jobClass || game.pendingClassChoice || game.pendingStyleChoice) throw new Error('Incomplete checkpoint');
  const c = game.player.renderCenter();
  game.camera.follow(c.x, c.y, 1, game.world);
  game.bus.emit('bank');
  game.bus.emit('ability');
  game.bus.emit('quest');
  ui._refreshDisplaySettings?.();
  ui._invStale = true;
  if (ui._panelView) ui._showPanelView(ui._panelView);
  if (life && !ui.modal) ui.openLifeSkills?.();
  if (map && !ui.modal) {
    ui.openWorldMap(null, { view: mapMode });
    if (target && Number.isFinite(target.x) && Number.isFinite(target.y)) ui._mapViewport?.centre?.(target, target.zoom, false);
  }
  if (scroll && y != null) requestAnimationFrame(() => { scroll.scrollTop = y; });
  return next;
}

// A phone may discard the entire browser process. Remember safe navigation
// only, never a callback, a pending purchase or a request to start an activity.
const VIEW = 'awa-handoff-position';
export function rememberView(ui, name) {
  const map = ui.modal?.kind === 'worldmap';
  const v = ui._mapViewport?.target;
  const panel = document.getElementById('panel-body');
  const view = {
    name, at: Date.now(), tab: ui._panelView, scroll: panel?.scrollTop || 0,
    open: !ui.el.sidepanel?.classList.contains('collapsed'),
    map, mode: ui._mapMode, point: map && v ? { x: v.x, y: v.y, zoom: v.zoom } : null,
    life: ui.modal?.title === 'Life skills', mini: ui._mmZoomIndex,
  };
  try { sessionStorage.setItem(VIEW, JSON.stringify(view)); } catch { /* In-memory view still works. */ }
}

export function forgetView() {
  try { sessionStorage.removeItem(VIEW); } catch { /* Optional. */ }
}

export function reopenView(ui, name) {
  let view;
  try { view = JSON.parse(sessionStorage.getItem(VIEW)); } catch { /* No previous view. */ }
  forgetView();
  if (!view || view.name !== name || Date.now() - view.at > 86400000 || ui.modal) return;
  const allowed = ['inventory', 'equipment', 'skills', 'combat', 'quests', 'settings'];
  if (view.open && allowed.includes(view.tab)) {
    ui.showPanelView(view.tab);
    const panel = document.getElementById('panel-body');
    if (panel) requestAnimationFrame(() => { panel.scrollTop = view.scroll; });
  }
  if (Number.isInteger(view.mini) && view.mini >= 0 && view.mini <= 2) ui._setMinimapZoom(view.mini);
  if (view.map) {
    ui.openWorldMap(null, { view: view.mode === 'terrain' ? 'terrain' : 'atlas' });
    const p = view.point;
    if (p && Number.isFinite(p.x) && Number.isFinite(p.y) && p.zoom >= 1 && p.zoom <= 20) {
      ui._mapViewport?.centre?.(p, p.zoom, false);
    }
  } else if (view.life) ui.openLifeSkills?.();
}
