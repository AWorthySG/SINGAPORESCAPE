// Installing the game as an app (a Progressive Web App): registers the service
// worker (sw.js) and keeps the browser's install offer so Settings can show an
// "Install as an app" button. Everything here is guarded: tests and older
// browsers without these APIs simply skip it.

let deferred = null;          // the browser's install offer, kept for later
let installedHere = false;
let prompting = false;
const listeners = new Set();  // told when the offer appears or is used
const notify = () => { for (const fn of listeners) fn(); };
const HIDE_UNTIL = 'singaporescape:install-hide-until';

// Snoozing only hides the title invitation. Settings always keeps the guide.
export function snoozeInstall(days = 7) {
  try { localStorage.setItem(HIDE_UNTIL, String(Date.now() + days * 86400000)); } catch { /* private browsing */ }
}

export function showInstallOffer() {
  if (isInstalled()) return false;
  try { if (Number(localStorage.getItem(HIDE_UNTIL)) > Date.now()) return false; } catch { /* session only */ }
  return true;
}

function installed() {
  installedHere = true;
  deferred = null;
  snoozeInstall(90);
  notify();
}

export function initPwa() {
  if (typeof window === 'undefined') return Promise.resolve(false);
  if (window.awaCaptureInstall) {
    window.removeEventListener('beforeinstallprompt', window.awaCaptureInstall);
    deferred = window.awaInstallOffer || null;
    delete window.awaCaptureInstall;
    delete window.awaInstallOffer;
  }
  if (isInstalled()) {
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', '#101d28');
    snoozeInstall(90);
  }
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();   // we show our own button instead of the browser's mini bar
    deferred = e;
    notify();
  });
  window.addEventListener('appinstalled', installed);
  if (!('serviceWorker' in navigator) || location.protocol === 'file:') return Promise.resolve(false);
  // Register after load. A failed registration should never trigger a large
  // download that this browser cannot use.
  return new Promise((resolve) => {
    async function register() {
      try {
        await navigator.serviceWorker.register('sw.js');
        resolve(true);
      } catch {
        if (navigator.onLine === false) window.addEventListener('online', register, { once: true });
        else resolve(false);
      }
    }
    if (document.readyState === 'complete') register();
    else window.addEventListener('load', register, { once: true });
  });
}

/** Running as an installed app already? */
export function isInstalled() {
  if (typeof window === 'undefined') return false;
  return installedHere || navigator.standalone === true || window.matchMedia?.('(display-mode: standalone)').matches
    || (!window.document?.fullscreenElement && window.matchMedia?.('(display-mode: fullscreen)').matches);
}

/** Can we show the browser's install dialog right now? */
export const canInstall = () => !!deferred && !prompting && !isInstalled();

/** iPhone / iPad Safari: no install dialog, but "Add to Home Screen" works. */
export function isIos() {
  if (typeof navigator === 'undefined') return false;
  return /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
}

/** Call directly in a tap handler. A missing or expired offer returns null
 *  so the caller can show manual steps. A declined prompt returns false. */
export async function promptInstall() {
  if (!canInstall()) return null;
  const e = deferred; deferred = null;
  prompting = true;
  try {
    const result = await e.prompt();
    const choice = result?.outcome ? result : await e.userChoice;
    if (choice?.outcome === 'accepted' || installedHere) {
      snoozeInstall(90);
      return true;
    }
    if (choice?.outcome !== 'dismissed') return null;
    snoozeInstall();
    return false;
  } catch { return null; }
  finally { prompting = false; notify(); }
}

export function onInstallChange(fn) { listeners.add(fn); return () => listeners.delete(fn); }
