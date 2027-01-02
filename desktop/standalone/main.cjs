'use strict';

const { app, BrowserWindow, dialog, ipcMain, Menu, session } = require('electron');
const path = require('node:path');
const { START, SOLO, ONLINE, pageMode, serveSolo, serveStart } = require('./local.cjs');
const { productName } = require('./package.json');

app.setName(productName);
app.enableSandbox();
if (process.platform === 'win32') app.setAppUserModelId('com.a-worthy.adventure.game');

const mac = process.platform === 'darwin';
const preferences = {
  sandbox: true, contextIsolation: true, nodeIntegration: false, nodeIntegrationInWorker: false,
  webSecurity: true, allowRunningInsecureContent: false, webviewTag: false, devTools: false,
  spellcheck: false, navigateOnDragDrop: false
};
const windowOptions = {
  title: productName, backgroundColor: '#102735', width: 1350, height: 850,
  minWidth: 800, minHeight: 560, show: false, autoHideMenuBar: false
};

let home, current, confirming = false, quitting = false;
const sessions = new Map();

function gameSession(mode) {
  if (sessions.has(mode)) return sessions.get(mode);
  const ses = session.fromPartition('persist:adventure-' + mode);
  const origin = mode === 'solo' ? SOLO : ONLINE;
  const permissionOK = (contents, permission) => {
    if (!contents || contents.isDestroyed() || current?.win.webContents !== contents) return false;
    return pageMode(contents.getURL()) === mode &&
      ['fullscreen', 'pointerLock', 'clipboard-sanitized-write'].includes(permission);
  };
  ses.setPermissionRequestHandler((wc, permission, respond) => respond(permissionOK(wc, permission)));
  ses.setPermissionCheckHandler(permissionOK);
  ses.setDevicePermissionHandler(() => false);
  ses.setUserAgent(ses.getUserAgent() + ' AWorthyApp/1 Desktop');
  if (mode === 'solo') {
    ses.protocol.handle('https', serveSolo);
    ses.webRequest.onBeforeRequest({ urls: ['<all_urls>'] }, ({ url }, next) => {
      next({ cancel: !(url.startsWith(SOLO + '/') || url.startsWith('blob:' + SOLO + '/') || url.startsWith('data:')) });
    });
  }
  ses.on('will-download', (event, item, wc) => {
    // The game exports save backups and photos. No remote installers or
    // arbitrary filenames are accepted from either renderer.
    const filename = item.getFilename();
    if (!wc || wc !== current?.win.webContents || !item.getURL().startsWith('blob:' + origin + '/') ||
        !/^[a-z0-9_ -]{1,128}\.(txt|png|jpe?g|webp)$/i.test(filename)) {
      event.preventDefault();
      return;
    }
    item.setSaveDialogOptions({ title: 'Save a copy', defaultPath: path.join(app.getPath('downloads'), filename) });
  });
  sessions.set(mode, ses);
  return ses;
}

function state(message = '', busy = false) {
  if (home && !home.isDestroyed()) home.webContents.send('state', { message, busy });
}

function reveal(win) {
  if (!win || win.isDestroyed()) return;
  if (win.isMinimized()) win.restore();
  win.show();
  win.focus();
}

function showHome(message) {
  if (quitting || !home || home.isDestroyed()) return;
  state(message);
  reveal(home);
}

function cancelStart(message = '') {
  const game = current;
  if (!game || game.ready) return;
  clearTimeout(game.timeout);
  game.message = message;
  game.allowClose = true;
  game.win.destroy();
}

// Normal transitions close the running game's window so it receives pagehide
// and can checkpoint before the next character starts. Never copy saves
// between partitions, including when connectivity is lost.
async function leave(next) {
  const game = current;
  if (!game || confirming) return;
  if (!game.ready) {
    if (next === 'quit') quitting = true;
    cancelStart();
    if (quitting) app.quit();
    return;
  }
  confirming = true;
  const action = next === 'quit' ? 'Quit' : next === 'home' ? 'Return to start' :
    next === 'online' ? 'Switch to online' : 'Switch to solo';
  const detail = game.mode === 'online'
    ? 'Wait for your account to finish syncing before leaving. Offline solo uses a separate character.'
    : 'Your solo progress stays on this computer. It won’t replace your online character.';
  try {
    const result = await dialog.showMessageBox(game.win, {
      type: 'question', message: action + '?', detail, buttons: ['Keep playing', action],
      defaultId: 0, cancelId: 0, noLink: true
    });
    if (result.response !== 1 || current !== game) return;
    game.next = next;
    game.allowClose = true;
    if (next === 'quit') quitting = true;
    game.win.close();
  } finally { confirming = false; }
}

function openGame(mode) {
  if (current || quitting || !['solo', 'online'].includes(mode)) return;
  state(mode === 'online' ? 'Connecting to the island…' : 'Opening your local world…', true);
  const ses = gameSession(mode);
  const win = new BrowserWindow({ ...windowOptions, ...home.getNormalBounds(),
    webPreferences: { ...preferences, session: ses } });
  const game = current = { win, mode, ready: false, allowClose: false, next: 'home' };
  const wc = win.webContents;
  const origin = mode === 'solo' ? SOLO : ONLINE;
  const failure = mode === 'online'
    ? 'Couldn’t reach the online game. Check your connection and retry, or choose offline solo.'
    : 'Couldn’t read the local game. Try again or reinstall the app. Your save is stored separately.';

  function route(url, sameWindow) {
    const destination = pageMode(url);
    if (!destination) return false;
    if (destination !== mode) {
      if (game.ready && current === game) void leave(destination);
      return false;
    }
    if (!url.startsWith(origin + '/')) return false;
    if (!sameWindow && game.ready) void win.loadURL(url).catch(() => {});
    return sameWindow;
  }
  wc.setWindowOpenHandler(({ url }) => { route(url, false); return { action: 'deny' }; });
  wc.on('will-attach-webview', event => event.preventDefault());
  for (const name of ['will-navigate', 'will-redirect']) {
    wc.on(name, event => { if (!route(event.url, true)) event.preventDefault(); });
  }
  wc.on('will-frame-navigate', event => { if (!event.isMainFrame) event.preventDefault(); });
  wc.on('page-title-updated', event => event.preventDefault());
  win.setTitle(productName + (mode === 'solo' ? '  ·  Offline solo' : '  ·  Online'));
  win.on('close', event => {
    if (game.allowClose) return;
    event.preventDefault();
    void leave('quit');
  });
  win.once('closed', () => {
    clearTimeout(game.timeout);
    ses.flushStorageData();
    if (current !== game) return;
    current = null;
    if (quitting) { app.quit(); return; }
    showHome(game.message);
    if (game.next !== 'home') openGame(game.next);
  });
  const recover = message => {
    if (game !== current || game.allowClose) return;
    game.allowClose = true;
    game.message = message;
    win.destroy();
  };
  wc.on('render-process-gone', () => recover('The game stopped. Reopen your world to continue from your last save.'));
  wc.on('did-fail-load', (_event, code, _reason, _url, mainFrame) => {
    if (mainFrame && code !== -3) recover(failure);
  });
  game.timeout = setTimeout(() => recover(failure), 60000);
  wc.once('did-finish-load', () => {
    if (current !== game || game.allowClose) return;
    clearTimeout(game.timeout);
    game.ready = true;
    if (home.isMaximized()) win.maximize();
    if (home.isFullScreen()) win.setFullScreen(true);
    reveal(win);
    home.hide();
  });
  void win.loadURL(origin + '/').catch(() => recover(failure));
}

function start() {
  const ses = session.fromPartition('start-screen');
  ses.protocol.handle('https', serveStart);
  ses.setPermissionRequestHandler((_wc, _permission, respond) => respond(false));
  ses.setPermissionCheckHandler(() => false);
  ses.on('will-download', event => event.preventDefault());
  home = new BrowserWindow({ ...windowOptions,
    webPreferences: { ...preferences, session: ses, preload: path.join(__dirname, 'preload.cjs') } });
  const wc = home.webContents;
  wc.setWindowOpenHandler(() => ({ action: 'deny' }));
  wc.on('will-navigate', event => event.preventDefault());
  wc.on('will-attach-webview', event => event.preventDefault());
  const trusted = event => !home.isDestroyed() && home.isVisible() &&
    event.sender === wc && event.senderFrame === wc.mainFrame;
  ipcMain.on('choose', (event, mode) => {
    if (!trusted(event)) return;
    try { openGame(mode); } catch {
      if (current) cancelStart('Unable to open the game window. Please retry.');
      else state('Unable to open the game window. Please retry.');
    }
  });
  ipcMain.on('cancel', event => { if (trusted(event)) cancelStart(); });
  home.once('ready-to-show', () => reveal(home));
  home.on('close', event => {
    if (current && !quitting) { event.preventDefault(); void leave('quit'); }
  });
  const menu = Menu.buildFromTemplate([{
    label: mac ? productName : 'Game',
    submenu: [
      { label: 'Return to start', accelerator: 'CmdOrCtrl+Shift+H', click: () => void leave('home') },
      { type: 'separator' },
      ...(mac ? [{ role: 'hide' }, { role: 'hideOthers' }, { role: 'unhide' }, { type: 'separator' }] : []),
      { role: 'quit' }
    ]
  }, { label: 'Edit', submenu: [
    { role: 'undo' }, { role: 'redo' }, { type: 'separator' }, { role: 'cut' }, { role: 'copy' },
    { role: 'paste' }, { role: 'selectAll' }
  ] }, { label: 'Window', submenu: [
    { role: 'minimize' }, { role: 'togglefullscreen', accelerator: mac ? 'Ctrl+Cmd+F' : 'F11' }
  ] }]);
  Menu.setApplicationMenu(menu);
  void home.loadURL(START + '/home.html').catch(() => {
    dialog.showErrorBox(productName, 'The start screen is missing. Please reinstall the game.');
    app.quit();
  });
}

if (!app.requestSingleInstanceLock()) app.quit();
else {
  const activate = () => reveal(current?.ready ? current.win : home);
  app.on('second-instance', activate);
  app.on('activate', activate);
  app.on('before-quit', event => {
    if (current && !quitting) { event.preventDefault(); void leave('quit'); }
    else quitting = true;
  });
  app.on('window-all-closed', () => app.quit());
  app.whenReady().then(start);
}
