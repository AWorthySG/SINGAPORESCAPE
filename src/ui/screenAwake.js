// Screen wake is optional. The OS may revoke it on low battery or when the
// browser loses visibility. Never reacquire while another app is in front.
const KEY = 'awa-screen-awake';

export function installScreenWake(game, ui, loop, title) {
  if (!navigator.wakeLock?.request) return;
  let lock, requesting = false, nextTry = 0;
  try { game.keepScreenOn = localStorage.getItem(KEY) === '1'; } catch { /* session only */ }
  const wanted = () => game.keepScreenOn && !title.active && !document.hidden && loop.active;
  const refresh = async (showFailure = false) => {
    if (!wanted()) {
      if (lock) lock.release().catch(() => {});
      lock = null;
      return;
    }
    if (requesting || lock || (!showFailure && Date.now() < nextTry)) return;
    requesting = true;
    try {
      const current = await navigator.wakeLock.request('screen');
      if (!wanted()) return await current.release();
      lock = current;
      current.addEventListener('release', () => { if (lock === current) lock = null; }, { once: true });
    } catch {
      nextTry = Date.now() + 30000;
      if (showFailure) game.msg('Screen wake unavailable. Your device may dim the display to save power.', 'system');
    } finally { requesting = false; }
  };
  ui.toggleScreenWake = () => {
    game.keepScreenOn = !game.keepScreenOn;
    try { localStorage.setItem(KEY, game.keepScreenOn ? '1' : '0'); } catch { /* session only */ }
    refresh(true);
  };
  ui.refreshScreenWake = () => refresh();
  document.addEventListener('visibilitychange', ui.refreshScreenWake);
  window.addEventListener('pointerdown', () => { if (game.keepScreenOn && !lock) refresh(); }, { passive: true });
}
