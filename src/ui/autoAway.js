import { rememberView, forgetView } from './returnWorld.js';
import { captureAwayWork, saveAwayCheckpoint, saveGame, savesAreSuppressed, suppressSaves } from '../game/save.js';

const RETURN = 'awa-return-to-play';
const pref = name => 'awa-auto-away:' + name;
function optedIn(name) {
  try { return localStorage.getItem(pref(name)) === '1'; } catch { return false; }
}

export function initAutoAway(game, ui, sync) {
  const name = sync.account.username;
  game.autoAway = optedIn(name);
  ui.toggleAutoAway = () => {
    const enabled = !game.autoAway;
    if (enabled && !confirm('When you leave this game, let the server continue eligible activities for up to 8 hours? This can spend supplies and your character can die in combat. This applies to this account on this device.')) return;
    try { localStorage.setItem(pref(name), enabled ? '1' : '0'); }
    catch { game.msg('Could not save this setting on your device.', 'system'); return; }
    game.autoAway = enabled;
    if (enabled) {
      ui.setBackgroundEnabled(true);
      // Capture a baseline while visible to fit later handoffs into the
      // browser's smaller page-close request limit.
      if (sync.game && !sync._busy && !sync.choice && saveGame(game)) sync.uploadNow();
    } else sync._baseline = null;
    ui._refreshDisplaySettings?.();
  };
  try {
    const marker = JSON.parse(sessionStorage.getItem(RETURN));
    sessionStorage.removeItem(RETURN);
    return marker?.name === name && Date.now() - marker.at < 60000;
  } catch { return false; }
}

export function canHandOff(game) {
  if (!game.autoAway || !game.backgroundEnabled || game.pvpScene?.format === 'island-exchange' || savesAreSuppressed()) return false;
  const previous = game.awayEnabled;
  game.awayEnabled = true;
  try { return !!captureAwayWork(game); }
  finally { game.awayEnabled = previous; }
}

export function installAutoAway(game, sync, loop, background, title, sessionCurrent, ownsSave, restore, onReturn) {
  let active;
  // Normal autosaves and the cloud poll maintain the baseline while playing.
  // Only a real transfer needs an extra synchronous snapshot.

  function leave() {
    if (active || title.active || !sessionCurrent() || sync.choice || sync._handingOff ||
        (sync._busy && !sync._upload) || navigator.onLine === false || !canHandOff(game) ||
        !optedIn(sync.account.username) || background.pending > 0) return;
    const since = Date.now();
    if (loop.active) game.releaseAttack();
    game.collectLoot(true);
    const local = saveAwayCheckpoint(game);
    if (!local?.hasWork) return;
    document.getElementById('game-root').inert = true;
    rememberView(game.ui, sync.account.username);
    sync.setPaused(true);
    suppressSaves();
    background.finish();
    loop.stop();
    const send = () => {
      // park checks the exact stored bytes again after the upload settles.
      if (!sessionCurrent() || sync.choice) return false;
      return sync.park(local, true);
    };
    // The save may already be in flight from the blur event. Use the
    // revision it actually acknowledges, and never race it with park.
    active = { since, result: (sync._upload ? sync._upload.then(send) : sendAsync(send)).catch(() => false) };
  }

  async function sendAsync(send) { return send(); }

  game.ui.resumeParked = () => {
    if (active) return;
    document.getElementById('game-root').inert = true;
    active = { manual: true, result: Promise.resolve(true) };
    comeBack();
  };

  function finishReturn(notice, since) {
    forgetView();
    const { since: departed, visibleAt } = active;
    active = null;
    notice.remove();
    document.getElementById('game-root').inert = false;
    if (since != null) background.start(since);
    try {
      onReturn?.({ awayMs: departed == null ? null : Math.max(0, visibleAt - departed),
        waitMs: Math.max(0, Date.now() - visibleAt) });
    } catch { /* Diagnostics must never hold the player in the return screen. */ }
    loop.start();
    if (loop.active && background.running) background.leave();
  }

  async function comeBack() {
    if (!active || active.resuming || document.hidden) return;
    const state = active;
    state.resuming = true;
    state.visibleAt = Date.now();
    const notice = document.createElement('div');
    notice.className = 'sync-return';
    notice.setAttribute('role', 'status');
    notice.textContent = 'Reconnecting to your adventure…';
    document.body.appendChild(notice);
    const ok = await state.result;
    // Never advance the local clock on an ambiguous server response.
    // A short return can reuse the in-memory world only after an atomic
    // release proving the server has not advanced a single tick.
    if (ok && !state.manual && !document.hidden && Date.now() - state.since < 12000 &&
        await sync.releaseQuickSwitch().catch(() => false) && sessionCurrent()) {
      suppressSaves(false);
      if (ownsSave()) {
        finishReturn(notice, state.since);
        return;
      }
      suppressSaves();
    }
    if (ok && !document.hidden && sessionCurrent() && !game.ui.modal?.locked && !game.photoMode) {
      try {
        if (await restore()) {
          finishReturn(notice);
          return;
        }
      } catch { suppressSaves(); } // Reload from the durable checkpoint if the live view is unsafe.
    }
    if (document.hidden) {
      notice.remove();
      state.resuming = false;
      return;
    }
    try { sessionStorage.setItem(RETURN, JSON.stringify({ name: sync.account?.username, at: Date.now() })); } catch { /* title remains available */ }
    location.reload();
  }
  function visibility() { if (document.hidden) leave(); else comeBack(); }
  // On a direct hide, prepare the transfer before the normal pause listener.
  // A successful transfer already wrote an owned checkpoint and suppresses
  // further writes before loop.stop(). An ineligible or failed preparation
  // leaves the usual immediate local checkpoint and simulation untouched.
  document.addEventListener('visibilitychange', visibility, true);
  window.addEventListener('pagehide', leave, true);
  window.addEventListener('pageshow', comeBack);
}
