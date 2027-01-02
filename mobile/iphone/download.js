'use strict';

(() => {
  if (!document.documentElement.classList.contains('installed')) return;
  const phone = self.AWPhone;
  const $ = id => document.getElementById(id);
  const progress = document.querySelector('progress');
  const play = $('play'), download = $('download'), pause = $('pause'), remove = $('remove');
  const mb = n => Math.round(n / 1e6) + ' MB';
  let cache, game, release, transfer, registration, didPause, refresh = 0;
  let resumePending = false, removing = false;
  let repair = new URL(location.href).searchParams.has('repair');
  const show = (title, detail) => {
    $('heading').textContent = title;
    $('summary').textContent = detail;
  };
  function notice(message = '', error = false) {
    $('notice').textContent = message;
    $('notice').toggleAttribute('data-error', error);
  }

  function repaint() {
    if (game) {
      play.href = phone.url('play/' + game.version + '/');
      play.hidden = false;
      show('Ready to play', mb(game.index.bytes) + ' on this device · 2.5D and 3D');
    } else {
      play.hidden = true;
      play.removeAttribute('href');
      show('Download the game', 'Use Wi-Fi and keep this screen open until the download finishes.');
    }
    download.hidden = false;
    download.textContent = !release ? 'Reconnect and retry'
      : !game ? 'Download game · ' + mb(release.bytes)
      : game.version !== release.version ? 'Update solo game'
      : repair ? 'Repair game files' : 'Verify game files';
    download.classList.toggle('primary', !game);
    if (game && !release) download.textContent = 'Check for updates';
  }

  async function ready() {
    if (!('serviceWorker' in navigator) || !self.caches || !self.crypto?.subtle) {
      throw new Error('Storage unavailable');
    }
    // A cold offline launch must not depend on a new registration request.
    const scope = phone.root.href;
    let worker = await navigator.serviceWorker.getRegistration(scope);
    if (worker?.scope !== scope || !worker.active) {
      await navigator.serviceWorker.register(phone.url('worker.js'), { scope, updateViaCache: 'none' });
      worker = await navigator.serviceWorker.ready;
    }
    if (worker.scope !== scope || !worker.active) throw new Error('Unavailable');
    registration = worker;
    if (navigator.onLine !== false) worker.update().catch(() => {});
    cache = await caches.open(phone.storeName);
    game = await phone.installed(cache);
    resumePending = !game && (await cache.keys()).length > 0;
    remove.hidden = !game && !resumePending;
    repaint();
    if (repair || resumePending) {
      notice('Some game files are missing. Reconnect and resume. Your character is stored separately.', true);
    }
    // Slow Wi-Fi should never trigger the startup watchdog once local
    // storage and the worker are ready. Play remains available offline.
    void checkRelease();
  }

  async function checkRelease() {
    if (transfer || removing) return;
    const turn = ++refresh;
    download.disabled = true;
    download.textContent = 'Checking for updates…';
    let latest = null;
    try {
      if (navigator.onLine !== false) latest = await phone.latest();
    } catch { /* An existing installation stays playable without the network. */ }
    if (turn !== refresh || transfer || removing) return;
    release = latest;
    repaint();
    download.disabled = false;
    if (!latest) {
      notice(game ? 'You can play your downloaded version without internet.' :
        'Connect to the internet for the download. You can play offline once it finishes.', !game);
      return;
    }
    if (resumePending) {
      download.textContent = 'Resume download';
      notice('Verified files will be reused. You can keep your existing solo save.');
    } else if (game && game.version !== latest.version) {
      notice('An update is available. You can keep playing the current version until you’re ready.');
    } else if (!repair) {
      notice(game ? 'The latest solo game is installed.' : 'Online characters and solo characters are saved separately.');
    }
  }

  async function exclusive(action) {
    if (!navigator.locks) return action();
    return navigator.locks.request('aw-phone-download', { ifAvailable: true }, lock => {
      if (!lock) throw new DOMException('A download is already running', 'InvalidStateError');
      return action();
    });
  }

  async function begin() {
    if (transfer || removing || download.disabled) return;
    if (!cache || !registration) { location.reload(); return; }
    if (!release) {
      await checkRelease();
      if (!release || !resumePending || transfer || removing) return;
    }
    const version = release;
    const operation = transfer = new AbortController();
    didPause = false;
    refresh++;
    let lock;
    download.hidden = play.hidden = remove.hidden = true;
    $('transfer').hidden = pause.hidden = false;
    pause.disabled = false;
    progress.value = 0;
    $('counter').textContent = 'Preparing files…';
    show(game ? 'Updating game files' : 'Downloading Solo', 'Keep the app open. You can pause and resume later.');
    notice();
    navigator.storage?.persist?.().catch(() => {});
    navigator.wakeLock?.request('screen').then(held => {
      if (operation === transfer) lock = held;
      else held.release().catch(() => {});
    }).catch(() => {});
    try {
      game = await exclusive(() => phone.install(cache, version, operation, (done, total) => {
        progress.value = done / total;
        $('counter').textContent = Math.floor(done * 100 / total) + '% · ' + mb(done) + ' of ' + mb(total);
      }));
      resumePending = repair = false;
      // The file pointer is already permanent. A worker restart or iOS
      // navigation limit must not turn a successful install into a retry.
      try { if (location.search) history.replaceState(null, '', phone.root.href); } catch {}
      try { registration.active?.postMessage({ type: 'aw-phone-commit' }); } catch {}
      repaint();
      notice('Download complete. This game is ready without internet.');
    } catch (error) {
      repaint();
      if (didPause) {
        notice('Paused. Your verified files are saved on this device.');
      } else if (error.name === 'QuotaExceededError') {
        notice('There isn’t enough storage. Free some space on this device and resume.', true);
      } else if (error.name === 'InvalidStateError') {
        notice('Another window is already managing this download.', true);
      } else {
        notice('Download interrupted. Reconnect and resume to reuse verified files.', true);
      }
      resumePending = true;
      release = null;
      download.textContent = 'Resume download';
    } finally {
      transfer = null;
      lock?.release().catch(() => {});
      pause.hidden = $('transfer').hidden = true;
      remove.hidden = false;
    }
  }

  pause.addEventListener('click', () => {
    if (!transfer) return;
    pause.disabled = true;
    didPause = true;
    transfer.abort();
  });
  download.addEventListener('click', begin);
  remove.addEventListener('click', async () => {
    if (removing || transfer || !cache || !confirm('Remove downloaded game files? Your solo character will stay on this device. You’ll need to download the game again to play offline.')) return;
    removing = true;
    refresh++;
    play.hidden = true;
    remove.disabled = download.disabled = true;
    try {
      await exclusive(() => caches.delete(phone.storeName));
      location.replace(phone.root.href);
    } catch {
      removing = false;
      repaint();
      notice('Couldn’t remove the files. Close other Solo windows and try again.', true);
      remove.disabled = download.disabled = false;
    }
  });
  window.addEventListener('online', () => {
    if (!transfer && cache && !release) checkRelease();
  });
  window.addEventListener('pagehide', () => transfer?.abort());
  window.addEventListener('pageshow', event => { if (event.persisted) location.reload(); });

  let timer;
  const timeout = new Promise((_, reject) => {
    timer = setTimeout(() => reject(new Error('Installer timed out')), 30000);
  });
  Promise.race([ready(), timeout]).catch(() => {
    if (game) return;
    show('Couldn’t start the download', 'Connect to Wi-Fi, check available storage and try again.');
    download.textContent = 'Try again';
    download.hidden = download.disabled = false;
    notice('Use the Home Screen icon outside private browsing. Your save hasn’t been changed.', true);
  }).finally(() => clearTimeout(timer));
})();
