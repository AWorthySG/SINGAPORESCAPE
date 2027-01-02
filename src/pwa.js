import { duelFragment } from './arena/liveInvite.js';
import { validChannel } from './arena/islandProtocol.js';
import { browserEdition, desktopApp, phoneSolo, privateEdition } from './core/privateEdition.js';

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
  if (typeof document !== 'undefined' && typeof location !== 'undefined') captureLaunch();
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
  // Desktop ships the offline world and opens the current online client on
  // launch. Don't precache another copy of the game in that partition.
  if (desktopApp || !('serviceWorker' in navigator) || location.protocol === 'file:') return Promise.resolve(false);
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
  return installedHere || desktopApp || /\bAWorthyApp\/1 (Android|iOS)\b/.test(navigator.userAgent)
    || navigator.standalone === true || window.matchMedia?.('(display-mode: standalone)').matches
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

// A launch can suggest a meeting point. Only the player can join or ride.
const intents = new Set(['map', 'skills', 'away', 'arena', 'island']);
let pending, navigate, openCamera, invitation = '';

function queueView(view, code = '') {
  if (!intents.has(view)) return;
  invitation = view === 'arena' || view === 'island' ? code : '';
  pending = view;
  navigate?.();
}

export function appLaunch(href, current) {
  const page = new URL(href);
  const base = new URL('.', current);
  if (page.origin !== base.origin || page.username || page.password ||
      ![base.pathname, base.pathname + 'index.html'].includes(page.pathname)) return;
  const match = /^#island=(public|[A-Z0-9]{8})\.([a-z0-9_-]{1,48})$/.exec(page.hash);
  const meetup = match && validChannel(match[1]) ? match[1] + '.' + match[2] : '';
  const code = meetup || duelFragment(page.hash);
  const fromHash = !!code || page.hash === '#arena';
  const view = meetup ? 'island' : fromHash ? 'arena' : page.searchParams.get('open');
  const mode = page.searchParams.get('view');
  const camera = mode === '3d' || mode === '2d' ? mode : null;
  if (!intents.has(view)) return camera ? { camera, cleanURL: page.href } : undefined;
  if (fromHash) page.hash = '';
  page.searchParams.delete('open');
  return { view, code, cleanURL: page.href, ...(camera ? { camera } : {}) };
}

function captureLaunch() {
  const parse = (href, clean = false) => {
    try {
      const request = appLaunch(href, location.href);
      if (!request) return;
      // Cold starts read the address when the renderer is ready. An installed
      // app may already be running when it receives a link to the other view.
      if (!clean && request.camera) openCamera?.(request.camera);
      if (request.view) queueView(request.view, request.code);
      if (clean) history.replaceState(history.state, '', request.cleanURL);
    } catch { /* Some embedded browsers disable URL changes. */ }
  };
  parse(location.href, true);
  window.addEventListener('hashchange', () => parse(location.href, true));
  // focus-existing launches send the URL here instead of navigating.
  try { window.launchQueue?.setConsumer?.(launch => { if (launch.targetURL) parse(launch.targetURL); }); }
  catch { /* The original launch URL still works in embedded browsers. */ }
  navigator.serviceWorker?.addEventListener?.('message', e => {
    if (e.data?.type === 'awa-launch' && e.source === navigator.serviceWorker.controller) queueView(e.data.open);
  });
  // The login form has its own retry handling. Offer this only for a stalled
  // game boot, and never clear local progress or restart a session on a timer.
  window.setTimeout?.(() => {
    const loader = document.querySelector('#splash.loading:not(.hidden) #splash-loader');
    if (!loader || document.body.classList.contains('account-required')) return;
    const retry = loader.appendChild(document.createElement('button'));
    retry.type = 'button';
    retry.className = 'app-boot-retry';
    retry.textContent = 'Taking too long? Reopen game';
    retry.onclick = () => location.reload();
  }, 25000);
}

/** Called only after the account gate and the local/cloud save decision.
 *  Defer a launch while a report or another decision is in front. */
export function installAppNavigation(ui, title, sync, sessionCurrent, hideSplash) {
  const game = ui.game;
  openCamera = mode => {
    if (sessionCurrent() && !sync.choice && !game.photoMode && !game.story?.scene)
      ui.setWorldView?.(mode === '3d', false);
  };
  const root = document.getElementById('game-root');
  const account = document.getElementById('acct-overlay');
  const ready = () => !document.hidden && !document.body.inert && !root.inert && !title.active && !sync.choice &&
    !sync._handingOff && sessionCurrent() && !game.pendingStyleChoice && !game.pendingClassChoice;
  // Reconciliation sometimes has to rebuild the page. Preserve only the
  // requested view on such a reload, never the notification payload.
  const key = 'awa-return-view';
  try {
    const last = JSON.parse(sessionStorage.getItem(key));
    sessionStorage.removeItem(key);
    if (!pending && last?.user === sync.account.username && Date.now() - last.at < 120000) queueView(last.view);
  } catch { /* Launch once without restoring a view. */ }
  window.addEventListener('pagehide', () => {
    if (!pending || (!sync._handingOff && !root.inert)) return;
    try { sessionStorage.setItem(key, JSON.stringify({ view: pending, user: sync.account.username, at: Date.now() })); }
    catch { /* Storage is optional. */ }
  });
  ui.openAwayReport = () => import('./ui/awayPlay.js').then(m => {
    if (ready() && !ui.modal?.locked) m.lastAwayReport(game);
  }).catch(() => game.msg('Reopen the game to read the report.', 'system'));
  installUpdates(ui, sync, ready);
  let arena, loading;
  const route = () => {
    if (!pending || document.hidden || !sessionCurrent() || sync.choice || (account && !account.hidden)) return;
    const resume = document.querySelector('.away-transfer[open] button:enabled');
    if (resume) { resume.focus(); return; }
    if (title.active) {
      if (title.ready && !title.leaving && game.jobClass && !game.pendingClassChoice && !game.pendingStyleChoice) hideSplash();
      return;
    }
    if (document.querySelector('.away-report[open]') && pending === 'away') pending = null;
    if (!pending || !ready() || game.pvpScene || ui.pvpScene || game.story?.scene || ui.cmdSearch?.isOpen() ||
        document.querySelector('dialog[open]')) return;
    if (pending === 'island') {
      if (ui.modal || game.arenaDuel || game.photoMode) return;
      const code = invitation;
      pending = null;
      invitation = '';
      if (!code) ui.openSharedIsland?.();
      else if (!ui.offerIslandRally?.(...code.split('.'))) game.msg('That island meeting point is unavailable.', 'system');
      return;
    }
    if (pending === 'arena') {
      if (game.arenaDuel) return;
      if (ui.modal) {
        // A warm invite can fill an idle lobby. Never replace an active
        // search, match, lesson or save decision with an incoming link.
        if (ui.modal.kind === 'arena' && (!invitation || ui.modal.offerInvite?.(invitation))) {
          pending = null;
          invitation = '';
        }
        return;
      }
      if (!arena) {
        if (!loading) loading = import('./ui/arenaui.js').then(m => {
          arena = m;
          route(); // recheck the session and every blocking surface after the load
        }).catch(() => {
          loading = null;
          if (pending !== 'arena') return;
          pending = null;
          invitation = '';
          game.msg('The Arena could not load. Reopen your invitation when online.', 'system');
        });
        return;
      }
      const code = invitation;
      pending = null;
      invitation = '';
      try { arena.openArena(ui, 'live', '', null, code); }
      catch { game.msg('Could not open Live PvP. Try Live Arena under Combat.', 'system'); }
      return;
    }
    if (ui.modal) return;
    const view = pending;
    pending = null;
    if (view === 'skills') ui.openLifeSkills?.();
    if (view === 'map') ui.openWorldMap();
    if (view === 'away') ui.openAwayReport();
  };
  navigate = route;
  // Launch through the same gate as an invitation. Only the join form is
  // opened, so a solo player never starts a session or shares a location.
  const views = title.splash?.querySelector('.launch-view');
  if (views && (!privateEdition || browserEdition)) {
    const control = document.createElement(browserEdition ? 'a' : 'button');
    control.className = 'launch-together';
    const icon = document.createElement('img');
    icon.src = 'assets/icons/ui-hover-friend.webp';
    icon.alt = '';
    icon.width = icon.height = 34;
    const text = document.createElement('span');
    const caption = document.createElement('small');
    text.textContent = browserEdition ? 'Play online with friends' : 'Play together';
    caption.textContent = browserEdition ? 'Separate account save · Back up first' : '2.5D and 3D share the same island';
    text.append(caption);
    control.append(icon, text);
    if (phoneSolo) {
      text.firstChild.textContent = 'Offline solo';
      caption.textContent = 'Manage download and updates';
      icon.src = 'assets/app/icon-192.png';
      control.href = '../../';
    } else if (browserEdition) {
      const view = views.querySelector?.('[aria-pressed="true"]')?.dataset.worldView;
      control.href = 'https://adventure.a-worthy.com/' + (view ? '?view=' + view : '');
      control.rel = 'noreferrer';
    } else {
      control.type = 'button';
      control.addEventListener('click', () => {
        if (!title.ready || title.leaving || !sessionCurrent()) return;
        if (pending !== 'island') queueView('island');
        if (title.active && !title.leaving) hideSplash();
      });
    }
    views.after(control);
  }
  // A PvP return finishes after the world simulation resumes.
  ui.onWorldReturn = route;
  game.bus?.on('storyscene', () => { if (pending && !game.story?.scene) route(); });
  document.addEventListener('visibilitychange', route);
  document.addEventListener('close', event => {
    // An explicit choice on the receipt takes precedence over a launch.
    if (event.target.dataset?.actionTaken) pending = null;
    route();
  }, true);
  const back = appBack(ui, root, title);
  const watch = new MutationObserver(() => {
    if (pending) route();
    back?.();
  });
  for (const el of [root, account, title.splash, ui.el.modalOverlay, ui.el.modalClose, ui.el.sidepanel]) {
    if (el) watch.observe(el, { attributes: true, attributeFilter: el === root ? ['inert'] : ['class', 'hidden'] });
  }
  title.later(route);
  back?.();
}

// Chrome on Android sends system Back to a CloseWatcher before leaving
// the app. Observe the small, fixed set of open/close surfaces only. Keep
// the browser's native Back behaviour when no game surface is open.
function appBack(ui, root, title) {
  if (ui.game.desktopDisplay || !window.CloseWatcher) return;
  const panel = ui.el.sidepanel, chat = document.getElementById('chatbox');
  const visible = el => el && !el.classList.contains('hidden');
  const expanded = el => el && !el.classList.contains('collapsed');
  function action() {
    if (title.active || root.inert || document.body.inert || document.querySelector('dialog[open], #acct-overlay:not([hidden])')) return;
    if (ui.cmdSearch?.isOpen?.()) return () => ui.cmdSearch.close();
    if (visible(ui.el.contextMenu)) return () => ui.hideContextMenu();
    if (ui._cardOpen) return () => ui.closeTouchCard();
    if (ui.modal) {
      if (!ui.modal.locked) return ui.modal.back ? () => ui.modal.back() : () => ui.closeModal();
      return;
    }
    if (expanded(panel) && !ui._collapse?.panelPinned) return () => {
      if (panel.classList.contains('sheet-full')) ui._setSheetSize(false);
      else ui._closeSidePanel();
    };
    if (expanded(chat) && !ui._collapse?.chatPinned) return () => ui._collapseApply?.chat?.(true);
  }
  let watcher;
  function refresh() {
    if (!action()) {
      watcher?.destroy();
      watcher = null;
    } else if (!watcher) {
      try { watcher = new window.CloseWatcher(); } catch { return; }
      watcher.onclose = () => {
        watcher = null;
        action()?.();
        refresh();
      };
    }
  }
  const changes = new MutationObserver(refresh);
  for (const el of [ui.el.contextMenu, ui.el.tooltip, chat]) {
    if (el) changes.observe(el, { attributes: true, attributeFilter: ['class'] });
  }
  // Search is mounted on demand. Native dialogs manage Back themselves.
  const added = new MutationObserver(records => {
    let relevant = false;
    for (const record of records) for (const el of record.addedNodes) {
      if (el.id === 'cmd-search') {
        changes.observe(el, { attributes: true, attributeFilter: ['class'] });
        relevant = true;
      }
      if (el.tagName === 'DIALOG') relevant = true;
    }
    if (relevant) refresh();
  });
  added.observe(root, { childList: true });
  added.observe(document.body, { childList: true });
  document.addEventListener('close', refresh, true);
  return refresh;
}

// Service workers can activate while a player is in combat. Keep the current
// page running, even if its replacement has already finished installing.
function installUpdates(ui, sync, ready) {
  const worker = navigator.serviceWorker;
  const source = document.querySelector('script[type="module"][src]')?.src;
  const sheet = document.querySelector('link[rel="stylesheet"][href*="styles/site-"]')?.href;
  let changed = false, status, apply;
  const display = message => {
    if (!status?.isConnected) return;
    status.textContent = message;
    apply.hidden = !changed;
  };
  const installed = () => {
    const controller = worker?.controller;
    if (!controller || !source || !window.MessageChannel) return;
    const { port1, port2 } = new MessageChannel();
    const close = window.setTimeout(() => port1.close(), 3500);
    port1.onmessage = event => {
      clearTimeout(close);
      port1.close();
      if (controller !== worker.controller || !event.data?.entry) return;
      const { entry, css } = event.data;
      const update = new URL(entry, document.baseURI).href !== source ||
        (sheet && css && new URL(css, document.baseURI).href !== sheet);
      if (update && !changed && ready()) ui.game.msg('An update is ready. Open App updates in Settings when you want to restart.', 'system');
      changed = !!update;
      display(changed ? 'Update ready. Finish your activity before reopening.' : 'This game matches the installed version.');
    };
    try { controller.postMessage({ type: 'awa-release' }, [port2]); } catch { port1.close(); }
  };
  worker?.addEventListener?.('controllerchange', installed);
  ui.openAppUpdates = () => {
    if (!ready() || ui.modal?.locked) return;
    ui.openModal('App updates', body => {
      const card = document.createElement('div');
      card.className = 'app-update';
      body.replaceChildren(card);
      status = card.appendChild(document.createElement('p'));
      status.setAttribute('role', 'status');
      const check = card.appendChild(document.createElement('button'));
      check.type = 'button';
      check.textContent = 'Look for updates';
      check.disabled = !worker;
      apply = card.appendChild(document.createElement('button'));
      apply.type = 'button';
      apply.className = 'wm-go';
      apply.textContent = 'Save and reopen';
      const tip = card.appendChild(document.createElement('small'));
      tip.textContent = 'The game can update in the background. You can keep playing until your next launch. Your artwork is managed in Downloadable content pack.';
      display(changed ? 'Update ready. Finish your activity before reopening.' : worker
        ? 'Check for a new version without leaving the game.' : 'Reopen in your browser to get the latest version.');
      installed();
      check.onclick = async () => {
        check.disabled = true;
        display('Looking for an update…');
        try {
          const reg = await worker.getRegistration();
          if (!reg) return display('App installation is unavailable. Reconnect and reopen to retry.');
          await reg.update();
          if (!check.isConnected) return;
          const next = reg.installing || reg.waiting;
          if (next) {
            display('Preparing the new version…');
            next.addEventListener('statechange', () => {
              if (next.state === 'redundant' && check.isConnected) display('Update interrupted. You can still play this version.');
            });
          } else {
            display(changed ? 'Update ready. Finish your activity before reopening.' : 'No update found.');
            installed();
          }
        } catch { display('Could not reach the update service. Try again when connected.'); }
        finally { check.disabled = false; }
      };
      apply.onclick = async event => {
        const button = event.currentTarget;
        button.disabled = true;
        try {
          const { saveGame, savesAreSuppressed } = await import('./game/save.js');
          if (!button.isConnected) return;
          const game = ui.game;
          if (!ready() || sync._busy || savesAreSuppressed() || navigator.onLine === false) {
            display('Wait for your connection and save to finish syncing.');
          } else if (!game.player.alive || game.player.action || game.player.isMoving || game._inCombat() ||
              game.waves.active || game.story.scene || game.trainingPlan?.active) {
            display('Finish your activity and move to safety before reopening.');
          } else if (!saveGame(game)) {
            display('Could not save. Your game has stayed open.');
          } else {
            display('Reopening your adventure…');
            location.reload();
          }
        } catch { display('The update could not open. Keep playing and try later.'); }
        finally { button.disabled = false; }
      };
    });
  };
}
