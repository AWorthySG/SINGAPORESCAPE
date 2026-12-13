import { captureAwayWork, saveGame, savesAreSuppressed, suppressSaves } from '../game/save.js';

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
  if (!game.autoAway || !game.backgroundEnabled || savesAreSuppressed()) return false;
  const previous = game.awayEnabled;
  game.awayEnabled = true;
  try { return !!captureAwayWork(game); }
  finally { game.awayEnabled = previous; }
}

export function installAutoAway(game, sync, loop, background, title, sessionCurrent, ownsSave) {
  let active;
  // Routine cloud uploads still use their normal throttle. A checkpoint
  // here is a normal playable save, never permission to start a server job.
  loop.setInterval(() => {
    if (title.active || !sessionCurrent() || sync._busy || sync.choice || !canHandOff(game)) return;
    if (saveGame(game)) sync.tick();
  }, 75000);

  function leave() {
    if (active || title.active || !sessionCurrent() || sync.choice || sync._handingOff ||
        (sync._busy && !sync._upload) || navigator.onLine === false || !canHandOff(game) ||
        !optedIn(sync.account.username) || background.pending > 0) return;
    const since = Date.now();
    game.collectLoot(true);
    game.awayEnabled = true;
    try { if (!saveGame(game)) return; }
    finally { game.awayEnabled = false; }
    const local = sync.localSave();
    if (!local?.data.awayWork) return;
    document.getElementById('game-root').inert = true;
    sync.setPaused(true);
    suppressSaves();
    background.finish();
    loop.stop();
    const send = () => {
      if (!sessionCurrent() || sync.choice || sync.localSave()?.raw !== local.raw) return false;
      return sync.park(local, true);
    };
    // The save may already be in flight from the blur event. Use the
    // revision it actually acknowledges, and never race it with park.
    active = { since, result: (sync._upload ? sync._upload.then(send) : sendAsync(send)).catch(() => false) };
  }

  async function sendAsync(send) { return send(); }

  async function comeBack() {
    if (!active || active.resuming || document.hidden) return;
    const state = active;
    state.resuming = true;
    const notice = document.createElement('div');
    notice.className = 'sync-return';
    notice.setAttribute('role', 'status');
    notice.textContent = 'Reconnecting to your adventure…';
    document.body.appendChild(notice);
    const ok = await state.result;
    // Never advance the local clock on an ambiguous server response.
    // A short return can reuse the in-memory world only after an atomic
    // release proving the server has not advanced a single tick.
    if (ok && !document.hidden && Date.now() - state.since < 12000 &&
        await sync.releaseQuickSwitch().catch(() => false) && sessionCurrent()) {
      suppressSaves(false);
      if (ownsSave()) {
        active = null;
        notice.remove();
        document.getElementById('game-root').inert = false;
        background.start(state.since);
        loop.start();
        // Keep pause and checkpoint listeners ahead of handoff on the next switch.
        document.removeEventListener('visibilitychange', visibility);
        document.addEventListener('visibilitychange', visibility);
        if (loop.active) background.leave();
        return;
      }
      suppressSaves();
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
  document.addEventListener('visibilitychange', visibility);
  window.addEventListener('pagehide', leave);
  window.addEventListener('pageshow', comeBack);
}
