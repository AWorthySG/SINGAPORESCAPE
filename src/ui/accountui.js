// Account access before the game starts, then the Account window on the
// title screen and in Settings. Both share the save comparison and controls.
import { clearGameTimer, setGameTimeout } from '../core/loop-controller.js';
import { browserEdition, desktopApp, phoneSolo, privateEdition } from '../core/privateEdition.js';
import { isInstalled, isIos } from '../pwa.js';
import { exportSaveCode, hasSave, importSaveData, ownsCurrentSave, readSaveCode, storedSaveCode } from '../game/save.js';
import { cloud, saveSummary, STATUS_TEXT } from '../game/cloud.js';
import { CLASS_BY_ID } from '../data/classes.js';
import { glyphArtHTML } from '../render/icons.js';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/** "3 h 20 min", "45 min", or "not counted yet" for saves from before play time was kept. */
export function playTimeText(ms) {
  if (!ms) return 'not counted yet';
  const min = Math.floor(ms / 60000);
  if (min < 60) return `${Math.max(1, min)} min`;
  return `${Math.floor(min / 60)} h ${min % 60} min`;
}
/** "just now", "5 min ago", "3 h ago", "2 days ago". */
export function agoText(ms, now = Date.now()) {
  if (!ms) return 'unknown';
  const s = Math.max(0, (now - ms) / 1000);
  if (s < 60) return 'just now';
  if (s < 3600) return `${Math.floor(s / 60)} min ago`;
  if (s < 86400) return `${Math.floor(s / 3600)} h ago`;
  const d = Math.floor(s / 86400);
  return d < 30 ? `${d} day${d > 1 ? 's' : ''} ago` : new Date(ms).toLocaleDateString();
}

let overlay = null;
let gate = null;
let pending = false;

function sync() { return cloud(); }

/** The world must wait for a verified account and a settled save. */
export async function requireAccount() {
  if (gate) return gate.ready;
  const locked = document.querySelectorAll('#splash:not([inert]), #game-root:not([inert])');
  locked.forEach((el) => { el.inert = true; });
  document.body.classList.add('account-required');
  let finish;
  const ready = new Promise((resolve) => { finish = resolve; });
  gate = { ready, finish, locked };
  // A returning player may launch before Wi-Fi has reconnected. Never
  // interrupt an account form, save choice or an in-flight retry.
  const reconnect = () => {
    if (gate && !pending && overlay?.dataset.view === 'retry' && sync().signedIn) verifyAccount();
  };
  window.addEventListener('online', reconnect);
  ready.then(() => window.removeEventListener('online', reconnect));
  showOverlay();
  await verifyAccount();
  return ready;
}

async function verifyAccount() {
  const c = sync();
  render('checking');
  let ok = false;
  try { ok = await c.boot(); } catch { /* Keep the account window open for a retry. */ }
  if (browserEdition && !ok) return render('storage');
  if (!c.signedIn) return render('login');
  if (c.choice) return render('choose');
  if (ok !== true) return render('retry');
  const { finish, locked } = gate;
  gate = null;
  closeAccount();
  locked.forEach((el) => { el.inert = false; });
  document.body.classList.remove('account-required');
  finish(true);
}

function showOverlay() {
  if (!overlay) {
    overlay = document.createElement('div');
    overlay.id = 'acct-overlay';
    overlay.tabIndex = -1;
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-labelledby', 'acct-title');
    overlay.innerHTML = `<div class="acct-card"><button class="acct-x close-x" aria-label="Close" type="button">${glyphArtHTML('ui-close', '&#10005;', 40, 'x-art')}</button><div class="acct-body"></div></div>`;
    // Keys typed here belong here: the title screen and the game listen on window.
    overlay.addEventListener('keydown', (e) => {
      e.stopPropagation();
      if (e.key === 'Escape') { e.preventDefault(); closeAccount(); }
      if (e.key !== 'Tab') return;
      const controls = overlay.querySelectorAll('button:not([hidden]):enabled, input:enabled, textarea:enabled, a[href]');
      const first = controls[0], last = controls[controls.length - 1];
      if (!first || e.target === overlay || e.target === (e.shiftKey ? first : last)) {
        e.preventDefault();
        (e.shiftKey ? last : first)?.focus();
      }
    });
    overlay.addEventListener('keyup', (e) => e.stopPropagation());
    overlay.addEventListener('click', (e) => { if (e.target === overlay) closeAccount(); });
    overlay.querySelector('.acct-x').addEventListener('click', closeAccount);
    document.body.appendChild(overlay);
  }
  overlay.hidden = false;
}

/** After boot, the title and Settings can inspect or sync the current account. */
export function openAccount() {
  if (typeof document === 'undefined' || gate || pending || !sync().signedIn) return;
  showOverlay();
  render(browserEdition ? 'browser' : sync().choice ? 'choose' : 'account');
}

export function closeAccount() {
  if (!overlay || gate || pending || sync().choice) return;
  overlay.hidden = true;
  overlay.querySelector('.acct-body').replaceChildren();
}

function render(view, data = {}) {
  const c = sync();
  // Keep the opening painting while a verified session needs no input.
  const root = document.documentElement;
  if (gate && (root.classList.contains('app-window') || root.classList.contains('app-launching') ||
      window.matchMedia?.('(pointer: coarse)').matches)) {
    root.classList.toggle('app-launching', view === 'checking');
    if (view === 'checking') {
      const stage = document.querySelector('.app-account-stage');
      if (stage) stage.textContent = browserEdition ? openingSave : 'Syncing your adventure…';
    }
  }
  overlay.dataset.view = view;
  overlay.querySelector('.acct-x').hidden = !!gate || view === 'choose';
  const body = overlay.querySelector('.acct-body');
  body.innerHTML = VIEWS[view](c, data);
  wire(body, view, c, data);
  overlay.querySelector('.acct-card').scrollTop = 0;
  // Don't pop up the phone keyboard over the account options on arrival.
  const field = body.querySelector('input, button');
  const touch = window.matchMedia?.('(pointer: coarse)').matches;
  (touch && gate ? overlay : field || overlay).focus({ preventScroll: true });
}

const field = (name, label, type = 'text', extra = '') =>
  `<label class="acct-field"><span>${label}</span><input name="${name}" type="${type}" ${extra}></label>`;
const heading = (text) => `<h2 id="acct-title">${gate ? '<img src="assets/title/mascot-sit.webp" alt="" width="62" height="62"><small>A-Worthy Adventure</small>' : ''}${text}</h2>`;

function summaryCard(title, s, extra = '') {
  if (!s) return `<div class="acct-save"><h3>${title}</h3><p>No save.</p></div>`;
  const cls = CLASS_BY_ID[s.jobClass]?.name || 'No class yet';
  return `<div class="acct-save"><h3>${title}</h3>
    <p class="acct-save-name">${esc(s.name || 'Unnamed hero')} <small>${esc(cls)}</small></p>
    <dl><dt>Total level</dt><dd>${esc(s.totalLevel || 0)}</dd>
    <dt>Quests done</dt><dd>${esc(s.quests || 0)}</dd>
    <dt>Time played</dt><dd>${playTimeText(s.playMs)}</dd>
    <dt>Saved</dt><dd>${agoText(s.savedAt)}</dd></dl>${extra}</div>`;
}

const localHint = privateEdition
  ? '<p class="acct-lead acct-private"><strong>Private 3D edition</strong>Profiles stay on this computer. First visit? Create a local account with a new password. Your live account is separate.</p>' : '';
const copyName = privateEdition ? 'profile' : 'cloud';
const localApp = phoneSolo || desktopApp;
const deviceName = phoneSolo ? 'device' : desktopApp ? 'computer' : privateEdition ? 'browser' : 'device';
const openingSave = localApp ? 'Opening your solo save…' : 'Opening your browser save…';
const localTitle = localApp ? 'Your offline solo save' : 'Your browser save';
const importLabel = desktopApp ? 'Import a local save' : 'Import browser save';

const VIEWS = {
  checking: () => `${heading('Getting ready')}
    <p class="acct-lead" role="status">${browserEdition ? openingSave : 'Checking your account and save…'}</p>`,

  storage: () => `${heading(localApp ? 'Solo save unavailable' : 'Allow browser storage')}
    <p class="acct-lead" role="alert">${localApp ? 'Check that you have space on this device, then try again.' : 'This edition saves here on your device. Allow storage for this site and make sure there’s space for a save.'}</p>
    <div class="acct-actions"><button class="acct-primary" data-retry>Try again</button>
    <button data-album>Open 3D gallery</button></div>`,

  browser: (c) => `${heading(browserEdition ? localTitle : desktopApp ? 'Bring a local save online' : 'Bring a browser save online')}
    <p class="acct-lead">${browserEdition && localApp ? 'Your solo character stays on this device. Keep a backup before changing devices or reinstalling.' : browserEdition ? 'Your character stays in this browser. Download a backup to bring it to your online account.' : 'Signed in as <b>' + esc(c.account.username) + '</b>. Both views already share your online character. Only import if you played the separate browser or offline solo edition.'}</p>
    <div class="acct-actions"><button data-backup ${hasSave() ? '' : 'disabled'}>Download backup</button></div>
    <p class="acct-small">${localApp ? (browserEdition
      ? 'Choose a backup below to restore a solo character. Your online account stays separate.'
      : 'Choose a backup from offline solo or the browser edition. Import replaces your online character. Download a backup first to keep both.') : browserEdition ? 'On the online title screen, choose <b>Account &amp; saves → Import browser save</b>. You can also restore a backup here. The two editions save separately.' : 'Get a file from <a href="https://adventure-3d.a-worthy.com/" target="_blank" rel="noreferrer">the browser edition</a> under <b>Import or back up a save</b>. Import replaces the current character. Download a backup first to keep both.'}</p>
    <label class="acct-field">Open a backup file<input type="file" data-save-file accept=".txt,text/plain"></label>
    <label class="acct-field">Or paste a code<textarea rows="3" data-restore spellcheck="false" autocomplete="off" placeholder="Paste your save code"></textarea></label>
    <div class="acct-saves" data-preview hidden></div>
    <p class="acct-error" role="status"></p>
    <div class="acct-actions"><button class="acct-primary" data-import>Review save</button><button data-close>Back</button></div>`,

  retry: (c) => `${heading('Unable to connect')}
    <p class="acct-lead" role="alert">We couldn’t verify the account and save for <b>${esc(c.account?.username)}</b>. ${privateEdition ? 'Keep the launcher open and try again.' : 'Check your connection and try again.'}</p>
    ${c.detail ? `<p class="acct-warn">${esc(c.detail)}</p>` : ''}
    <div class="acct-actions"><button class="acct-primary" data-retry>Retry</button>
    <button data-switch>Switch account</button></div>`,

  login: (c) => `${heading(privateEdition ? 'Open a local profile' : 'Log in to play')}${localHint}
    ${privateEdition ? '' : '<p class="acct-lead">Play with friends in 2.5D or 3D. You can switch views at any time.</p>'}
    ${c.status === 'signedOut' ? `<p class="acct-warn" role="alert">${esc(STATUS_TEXT.signedOut)}</p>` : ''}
    <form class="acct-form" method="post">
      ${field('username', 'Username', 'text', 'autocomplete="username" autocapitalize="none" spellcheck="false" required')}
      ${field('password', 'Password', 'password', 'autocomplete="current-password" required')}
      <p class="acct-error" role="alert"></p>
      <div class="acct-actions"><button class="acct-primary" type="submit">Log in</button>
      <button type="button" data-go="signup">${privateEdition ? 'Create local account' : 'Create account'}</button></div>
    </form>
    <button class="acct-link" type="button" data-go="recover">Forgot your password?</button>
    ${gate && !privateEdition && isIos() && !isInstalled() ? '<a class="acct-install-iphone" href="iphone/">Install on your Home Screen</a>' : ''}
    ${gate ? `<nav class="trial-links" aria-label="Play without signing in">
      <h3>Play without signing in</h3>
      <button class="acct-practice" type="button" data-practice>Try the game in 3D<small>Explore all 57 classes. Practice progress isn’t saved.</small></button>
      <button type="button" class="acct-practice" data-album>3D gallery<small>Outfits</small></button>
      <button type="button" class="acct-practice" data-match="arena">Local Arena<small>Duel or team up</small></button>
      <button type="button" class="acct-practice" data-match="party">Local bosses<small>1–4 players</small></button>
    </nav>` : ''}`,

  signup: () => `${heading(privateEdition ? 'Create a local account' : 'Create an account')}${localHint}
    <p class="acct-lead">If this device has a character without an account, the first account used here will inherit that character.</p>
    <form class="acct-form" method="post">
      ${field('username', 'Username <small>(3–20 letters, numbers or _)</small>', 'text', 'autocomplete="username" autocapitalize="none" spellcheck="false" maxlength="20" required')}
      ${field('password', 'Password <small>(at least 8 characters)</small>', 'password', 'autocomplete="new-password" minlength="8" required')}
      ${privateEdition ? '' : field('email', 'Email <small>(optional, only shown to you)</small>', 'email', 'autocomplete="email"')}
      <p class="acct-error" role="alert"></p>
      <div class="acct-actions"><button class="acct-primary" type="submit">Create account</button><button type="button" data-go="login">Back to login</button></div>
    </form>`,

  recover: () => `${heading('Reset your password')}
    <p class="acct-lead">Use your most recent recovery code to choose a new password.</p>
    <form class="acct-form" method="post">
      ${field('username', 'Username', 'text', 'autocomplete="username" autocapitalize="none" spellcheck="false" required')}
      ${field('code', 'Recovery code', 'text', 'autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="XXXX-XXXX-XXXX-XXXX-XXXX" required')}
      ${field('password', 'New password <small>(at least 8 characters)</small>', 'password', 'autocomplete="new-password" minlength="8" required')}
      <p class="acct-error" role="alert"></p>
      <div class="acct-actions"><button class="acct-primary" type="submit">Reset password</button><button type="button" data-go="login">Back to login</button></div>
    </form>`,

  code: (c, d) => `${heading('Your recovery code')}
    <p class="acct-lead">${d.fresh ? 'Your account is ready.' : 'Your password has changed.'} You’ll need this code if you forget your password. It’s shown <b>once</b>. Keep it somewhere safe.</p>
    <div class="acct-code" aria-label="Recovery code">${esc(d.code)}</div>
    <div class="acct-actions"><button data-copy>Copy code</button></div>
    <label class="acct-check"><input type="checkbox" data-kept> I have saved my recovery code</label>
    <div class="acct-actions"><button class="acct-primary" data-done disabled>Continue</button></div>`,

  account: (c) => `${heading(privateEdition ? 'Local profile' : 'Account')}
    <p class="acct-lead">Signed in as <b>${esc(c.account?.username)}</b>${c.account?.email ? ` <small>(${esc(c.account.email)})</small>` : ''}.</p>
    <p class="acct-status" data-s="${esc(c.status)}">${esc(c.statusText())}</p>
    ${c.last ? `<p class="acct-small">Last ${copyName} save ${agoText(c.last.savedAt)}</p>` : ''}
    <div class="acct-actions"><button class="acct-primary" data-sync>Save to ${copyName} now</button>
    <button data-logout>Log out</button></div>
    ${!privateEdition && document.body.classList.contains('title-on') ? '<div class="acct-actions"><button data-go="browser">' + importLabel + '</button></div>' : ''}
    <p class="acct-small">Logging out returns you to the login screen.</p>`,

  choose: (c, d) => c.choice?.cloud?.deleted ? `${heading(privateEdition ? 'Character deleted from this profile' : 'Character deleted in the cloud')}
    <p class="acct-lead">This device has progress that was never synced. Keep it to restore this character, or start over to discard this copy too.</p>
    ${summaryCard('On this ' + deviceName, c.choice.local, '<button class="acct-primary" data-keep="device">Restore device save</button>')}
    <div class="acct-actions"><button data-keep="cloud">Discard device save and start over</button></div>
    <p class="acct-error" role="alert">${esc(d.error)}</p>
    ${gate ? '<button class="acct-link" data-switch>Switch account</button>' : ''}` : `${heading('Which save do you want to keep?')}
    <p class="acct-lead">Both saves have changed. The one you keep will replace the other.</p>
    <div class="acct-saves">${summaryCard('On this ' + deviceName, c.choice?.local, '<button class="acct-primary" data-keep="device">Keep device save</button>')}
    ${summaryCard(privateEdition ? 'Local profile' : 'In the cloud', c.choice?.cloud?.summary, '<button class="acct-primary" data-keep="cloud">Keep ' + copyName + ' save</button>')}</div>
    <p class="acct-small">If you choose the ${copyName} save, this ${desktopApp ? 'app' : 'browser'} keeps a backup of the ${deviceName} save.${gate ? '' : ' The game will reload.'}</p>
    <p class="acct-error" role="alert">${esc(d.error)}</p>
    ${gate ? '<button class="acct-link" data-switch>Switch account</button>' : ''}`,
};

function wire(body, view, c, data) {
  if (view === 'browser' && (browserEdition || (!privateEdition && !gate))) {
    const feedback = body.querySelector('.acct-error');
    const field = body.querySelector('[data-restore]');
    const restore = body.querySelector('[data-import]');
    const browse = body.querySelector('[data-save-file]');
    const preview = body.querySelector('[data-preview]');
    const account = c.account;
    let reviewed;
    const reset = () => {
      reviewed = null;
      preview.hidden = true;
      preview.replaceChildren();
      feedback.textContent = '';
      restore.textContent = 'Review save';
    };
    field.oninput = reset;
    browse.onchange = async () => {
      const file = browse.files[0];
      if (!file) return;
      reset();
      field.value = '';
      if (file.size > 8 * 1024 * 1024) { feedback.textContent = 'Choose a smaller backup file (up to 8 MB).'; return; }
      browse.disabled = restore.disabled = field.disabled = true;
      try {
        field.value = (await file.text()).trim();
        if (!field.value) feedback.textContent = 'This file is empty.';
      } catch { feedback.textContent = 'Unable to read the file. You can paste the code instead.'; }
      finally { browse.disabled = restore.disabled = field.disabled = false; }
    };
    body.querySelector('[data-close]').onclick = () => browserEdition ? closeAccount() : openAccount();
    const backup = body.querySelector('[data-backup]');
    if (phoneSolo && navigator.canShare) backup.textContent = 'Save backup to Files';
    backup.onclick = async () => {
      const playing = !document.body.classList.contains('title-on');
      const code = playing && c.game?.jobClass && !c.game.pendingStyleChoice ? exportSaveCode(c.game) : storedSaveCode();
      if (!code) { feedback.textContent = 'Save your character before downloading a backup.'; return; }
      const link = document.createElement('a');
      link.download = 'A-Worthy-Adventure-' + new Date().toISOString().slice(0, 10) + '.txt';
      if (phoneSolo && navigator.canShare && navigator.share && typeof File === 'function') {
        const files = [new File([code], link.download, { type: 'text/plain' })];
        if (navigator.canShare({ files })) {
          try { await navigator.share({ files }); return; }
          catch (error) { if (error.name === 'AbortError') return; }
        }
      }
      link.href = URL.createObjectURL(new Blob([code], { type: 'text/plain' }));
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 30000);
    };
    restore.onclick = () => {
      const code = field.value.trim();
      if (!code) { feedback.textContent = 'Paste the whole save code first.'; return; }
      const local = browserEdition ? null : c.localSave();
      const owns = () => browserEdition ? c.ownsCopy() :
        c.canPlay && c.currentSession(account) && ownsCurrentSave(local?.raw ?? null) &&
        !c.choice && !c._busy && !c._handingOff && !c.tradePending && document.body.classList.contains('title-on');
      if (!owns()) { feedback.textContent = 'Wait for saving to finish or reload the title before importing.'; return; }
      const resultCode = readSaveCode(code);
      if (!resultCode.ok) { feedback.textContent = resultCode.error; return; }
      const incoming = saveSummary(resultCode.data);
      if (!browserEdition && (incoming.tradeSeal !== local?.summary?.tradeSeal || resultCode.data.awayWork)) {
        feedback.textContent = 'This backup belongs to a different trade history or an away session. Your current save is unchanged.';
        return;
      }
      if (!reviewed || reviewed.code !== code || reviewed.raw !== local?.raw) {
        reviewed = { code, raw: local?.raw };
        preview.innerHTML = (local ? summaryCard('On this account', local.summary) : '') + summaryCard('From backup', incoming);
        preview.hidden = false;
        feedback.textContent = '';
        restore.textContent = hasSave() ? 'Replace character' : 'Import character';
        preview.scrollIntoView({ block: 'nearest' });
        return;
      }
      const target = browserEdition ? (localApp ? 'offline solo' : 'this browser') : 'the account ' + account.username;
      if (!confirm('Use this backup in ' + target + '? Any existing character there will be replaced. Inventories cannot be combined.')) return;
      if (!owns()) { reset(); feedback.textContent = 'The active save changed. Reload before importing.'; return; }
      const result = importSaveData(resultCode.data);
      if (result.ok) location.reload();
      else feedback.textContent = result.error;
    };
    return;
  }
  body.querySelectorAll('[data-go]').forEach((el) => el.addEventListener('click', (e) => { e.preventDefault(); render(el.dataset.go); }));
  body.querySelector('[data-switch]')?.addEventListener('click', () => { c.logout(); render('login'); });
  body.querySelector('[data-retry]')?.addEventListener('click', verifyAccount);
  body.querySelector('[data-practice]')?.addEventListener('click', () => {
    if (!pending && gate) window.location.assign('preview-3d/index.html');
  });
  body.querySelector('[data-album]')?.addEventListener('click', () => {
    if (!pending && gate) window.location.assign('gallery-3d/index.html');
  });
  body.querySelectorAll('[data-match]').forEach(button=>button.addEventListener('click',()=>{
    if(!pending&&gate) window.location.assign('gallery-3d/index.html#match='+button.dataset.match);
  }));
  const form = body.querySelector('form');
  const err = body.querySelector('.acct-error');
  // Guard both form submissions and decisions while a request is in flight.
  const request = async (send) => {
    pending = true;
    const controls = overlay.querySelectorAll('button:enabled, input:enabled');
    controls.forEach((el) => { el.disabled = true; });
    overlay.setAttribute('aria-busy', 'true');
    overlay.focus({ preventScroll: true });
    try { return await send(); }
    catch { return false; }
    finally {
      pending = false;
      controls.forEach((el) => { el.disabled = false; });
      overlay.removeAttribute('aria-busy');
    }
  };
  if (form) {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (pending) return;
      const v = (n) => form.elements[n]?.value ?? '';
      // Quick checks here (the server checks again), so mistakes show at once.
      const u = v('username').trim();
      if (view !== 'login' && !/^[a-zA-Z0-9_]{3,20}$/.test(u)) { err.textContent = 'Usernames are 3 to 20 letters, numbers or underscores.'; return; }
      if (view !== 'login' && v('password').length < 8) { err.textContent = 'Passwords need at least 8 characters.'; return; }
      err.textContent = '';
      const submit = form.querySelector('[type="submit"]');
      const label = submit.textContent;
      submit.textContent = 'Please wait…';
      const r = await request(() => view === 'login' ? c.login(u, v('password'), { deferSync: true })
        : view === 'signup' ? c.signup(u, v('password'), v('email').trim(), { deferSync: true })
          : c.recover(u, v('code'), v('password'), { deferSync: true }));
      if (!r.ok) {
        submit.textContent = label;
        err.textContent = r.error || 'Couldn’t connect. Please try again.';
        submit.focus();
        return;
      }
      if (r.data?.recoveryCode) render('code', { code: r.data.recoveryCode, fresh: view === 'signup' });
      else await verifyAccount();
    });
  }
  if (view === 'code') {
    const done = body.querySelector('[data-done]');
    body.querySelector('[data-kept]').addEventListener('change', (e) => { done.disabled = !e.target.checked; });
    body.querySelector('[data-copy]').addEventListener('click', async (e) => {
      try { await navigator.clipboard.writeText(data.code); e.target.textContent = 'Copied ✓'; } catch {
        // No clipboard access: select the code so it can be copied by hand.
        if (!e.target.isConnected) return;
        const sel = getSelection(); const r = document.createRange(); r.selectNodeContents(body.querySelector('.acct-code')); sel.removeAllRanges(); sel.addRange(r);
        e.target.textContent = 'Select and copy it';
      }
    });
    done.addEventListener('click', verifyAccount);
  }
  if (view === 'account') {
    body.querySelector('[data-sync]').addEventListener('click', async () => {
      await request(() => c.uploadNow());
      if (c.signedIn) openAccount();
      else closeAccount();
    });
    body.querySelector('[data-logout]').addEventListener('click', () => c.logout());
  }
  if (view === 'choose') {
    body.querySelectorAll('[data-keep]').forEach((b) => b.addEventListener('click', async () => {
      if (c.choice?.cloud?.deleted && b.dataset.keep === 'cloud' && !confirm('Permanently discard this device’s unsynced character?')) return;
      const ok = await request(() => b.dataset.keep === 'cloud' ? c.takeCloud({ booting: !!gate }) : c.keepDevice());
      if (!c.signedIn) return gate ? render('login') : closeAccount();
      if (c.choice) return render('choose', { error: c.status === 'conflict' ? '' : c.statusText() });
      if (gate) return ok ? verifyAccount() : render('retry');
      render('account');
    }));
  }
}

// ---------------- Entry points ----------------
export function openDeleteCharacter(ui) {
  const c = sync(), account = c.account;
  const name = ui.game.player.name || 'your character';
  ui.openModal('Delete character?', body => {
    body.innerHTML = `<section class="recipe-card">
      <h4>${esc(name)} · ${esc(account?.username)}</h4>
      <p>${localApp && browserEdition ? 'This permanently deletes the offline solo character on this device. Your online account stays separate.' : browserEdition ? 'This permanently deletes the character saved in this browser. Your online character is separate.' : `This permanently deletes your character and progress from this ${deviceName} and your ${copyName} save. You’ll keep your account and choose a new class.`} Export a save first if you want a backup.</p>
      <p role="status" hidden></p>
      <footer class="recipe-card-actions">
        <button type="button" class="recipe-make" data-cancel>Keep character</button>
        <button type="button" data-delete>Delete and restart</button>
      </footer></section>`;
    const cancel = body.querySelector('[data-cancel]'), remove = body.querySelector('[data-delete]');
    const status = body.querySelector('[role="status"]');
    cancel.addEventListener('click', () => ui.closeModal());
    remove.addEventListener('click', async () => {
      const modal = ui.modal;
      modal.locked = cancel.disabled = remove.disabled = true;
      status.hidden = false;
      status.textContent = 'Deleting character…';
      try {
        const error = c.account === account ? await c.deleteCharacter() : 'Your account changed. Reload to continue.';
        status.textContent = error || 'Character deleted. Restarting…';
      } catch {
        status.textContent = 'Could not confirm deletion. Reload to sync your save.';
      } finally {
        modal.locked = cancel.disabled = remove.disabled = false;
      }
    });
  });
}

/** The title screen's account button and status, under the primary action. */
export function mountTitleAccount(splash) {
  const enter = splash?.querySelector('#splash-enter');
  if (!enter || splash.querySelector('#splash-account')) return;
  const box = document.createElement('div');
  box.className = 'splash-account';
  box.innerHTML = '<button id="splash-account" type="button">Account &amp; saves</button><span class="sa-status" aria-live="polite"></span>';
  (enter.closest('.splash-action') || enter).insertAdjacentElement('afterend', box);
  const btn = box.querySelector('button'), st = box.querySelector('.sa-status');
  if (browserEdition) btn.textContent = 'Import or back up a save';
  btn.addEventListener('click', (e) => { e.stopPropagation(); openAccount(); });
  const show = (c) => {
    st.textContent = c.signedIn ? c.statusText() : '';
    st.dataset.s = c.status;
  };
  sync().onChange(show);
  show(sync());
}

/** The Account section in Settings (ui.js hands over an empty element). */
export function accountSettings(el) {
  if (!el) return;
  el.className = 'set-account';
  el.innerHTML = '<div class="set-section">Account</div><button type="button" class="acct-open"></button><p class="hint acct-hint"></p>';
  const btn = el.querySelector('button'), hint = el.querySelector('.acct-hint');
  btn.addEventListener('click', () => openAccount());
  const show = (c) => {
    if (!el.isConnected && el.dataset.drawn) { off(); return; }
    el.dataset.drawn = '1';
    btn.textContent = browserEdition ? (localApp ? 'Solo save & backups' : 'Browser save & backups') : c.signedIn ? `Account · ${c.account.username}` : 'Account';
    hint.textContent = c.signedIn ? c.statusText() : '';
  };
  const off = sync().onChange(show);
  show(sync());
}

/** A small note that fades in when cloud saving changes state while playing. */
export function mountCloudToast() {
  const t = document.createElement('div');
  t.id = 'cloud-toast';
  t.setAttribute('aria-live', 'polite');
  document.body.appendChild(t);
  let hide = 0, prev = sync().status;
  sync().onChange((c) => {
    // The window is open: it shows the state itself. A conflict opens it.
    if (gate || pending) return;
    if (!c.signedIn) { closeAccount(); return; }
    if (c.status === 'conflict' && c.choice) { openAccount(); return; }
    if (overlay && !overlay.hidden) { if (overlay.dataset.view === 'account') render('account'); return; }
    const was = prev; prev = c.status;
    // Only the changes worth a glance: first save, going offline, coming back.
    const worth = (c.status === 'synced' && was !== 'synced') || c.status === 'offline' || c.status === 'error';
    if (!worth || was === c.status) return;
    t.textContent = c.statusText();
    t.dataset.s = c.status;
    t.classList.add('show');
    clearGameTimer(hide);
    hide = setGameTimeout(() => t.classList.remove('show'), 3200);
  });
}

/** Everything at once, from main.js once the UI is up. */
export function initAccountUi(splash) {
  mountTitleAccount(splash);
  if (browserEdition) return;
  mountCloudToast();
  if (sync().choice) openAccount();
}
