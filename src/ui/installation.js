import { canInstall, isInstalled, isIos, onInstallChange, promptInstall, showInstallOffer, snoozeInstall } from '../pwa.js';
import { browserEdition } from '../core/privateEdition.js';

const appIcon = '<img src="assets/app/icon-192.png" width="48" height="48" alt="">';
const installTitle = 'Install A-Worthy Adventure';

// The same help is reachable before entering the world and from Settings.
// Browser labels vary, especially when the game opens inside a messaging app.
function guideHTML(desktop) {
  const steps = desktop ? [
    'In Chrome or Edge, open the browser menu and choose <b>Install A-Worthy Adventure</b> or <b>Apps → Install this site as an app</b>.',
    'In Safari on Mac, choose <b>File → Add to Dock</b> if available.',
  ] : isIos() ? [
    'Open this page in <b>Safari</b> and tap <b>Share</b>. It may be under the <b>More</b> menu.',
    'Scroll down and tap <b>Add to Home Screen</b>.',
    'Keep <b>Open as Web App</b> on if shown, then tap <b>Add</b>.',
  ] : [
    'Open this page in <b>Chrome</b> and tap the three dots at the top right.',
    'Choose <b>Add to Home screen</b> or <b>Install app</b>.',
    'Choose <b>Install</b> if offered. If you only see <b>Create shortcut</b>, the icon will open in your browser.',
  ];
  const platform = desktop ? 'On your computer' : isIos() ? 'On iPhone or iPad' : 'On Android';
  return `<div class="install-instructions">
    <div class="install-platform">${appIcon}<b>${platform}</b></div>
    <ol>${steps.map(step => `<li>${step}</li>`).join('')}</ol>
    <p>${browserEdition
      ? 'Before installing, choose Settings → Export save. Some devices keep separate saves for installed apps. If your character is missing, import your copy from the title screen. Opening the game requires internet access.'
      : 'Let your save sync, then open the A-Worthy icon and sign in with the same account. You’ll need an internet connection.'}</p>
  </div>`;
}

function titleGuide(splash, trigger) {
  const panel = document.createElement('dialog');
  panel.className = 'install-guide';
  panel.setAttribute('aria-labelledby', 'install-heading');
  panel.innerHTML = `<h2 id="install-heading">${installTitle}</h2>${guideHTML(false)}
    <button type="button" autofocus>Done</button>`;
  splash.appendChild(panel);
  const inner = splash.querySelector('.splash-inner');
  const done = panel.querySelector('button');
  const restore = () => {
    panel.remove();
    inner.inert = false;
    trigger.focus({ preventScroll: true });
  };
  const close = () => panel.close ? panel.close() : restore();
  panel.addEventListener('keydown', e => {
    e.stopPropagation();
    if (e.key === 'Escape') { e.preventDefault(); close(); }
    if (e.key === 'Tab') { e.preventDefault(); done.focus(); }
  });
  panel.addEventListener('keyup', e => e.stopPropagation());
  panel.addEventListener('close', restore, { once: true });
  panel.addEventListener('click', e => {
    if (e.target === panel || e.target === done) close();
  });
  // Older iOS versions do not have showModal.
  if (panel.showModal) panel.showModal();
  else {
    inner.inert = true;
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-modal', 'true');
    panel.setAttribute('open', '');
    done.focus();
  }
}

export function mountInstallOffer(splash) {
  const action = splash?.querySelector('.splash-action');
  if (!action || !showInstallOffer()) return;
  const offer = document.createElement('div');
  offer.className = 'install-offer';
  offer.innerHTML = `<button type="button" class="install-start" aria-label="${installTitle}">
    ${appIcon}<span><strong>${installTitle}</strong><small>Launch from your home screen</small></span>
    </button><button type="button" class="install-later" aria-label="Remind me in a week">×</button>`;
  action.before(offer);
  splash.classList.add('has-install');
  const start = offer.querySelector('.install-start');
  const later = offer.querySelector('.install-later');
  const remove = () => {
    if (!offer.isConnected) return;
    const focused = offer.contains(document.activeElement);
    offer.remove();
    splash.classList.remove('has-install');
    off();
    if (focused) splash.querySelector('#splash-enter')?.focus({ preventScroll: true });
  };
  const off = onInstallChange(() => { if (isInstalled()) remove(); });
  later.addEventListener('click', () => { snoozeInstall(); remove(); });
  start.addEventListener('click', async () => {
    if (!canInstall()) return titleGuide(splash, start);
    start.disabled = later.disabled = true;
    const accepted = await promptInstall();
    if (!offer.isConnected) return;
    start.disabled = later.disabled = false;
    if (accepted === null) titleGuide(splash, start);
    else remove();
  });
  return remove;
}

export function mountInstallSetting(ui, button) {
  const desktop = !!ui.game.desktopDisplay;
  const refresh = () => {
    button.hidden = isInstalled();
    button.textContent = canInstall() ? installTitle : desktop ? 'Desktop installation guide' : 'Add to Home Screen';
  };
  button.addEventListener('click', async () => {
    if (isInstalled()) return;
    if (canInstall()) {
      button.disabled = true;
      const accepted = await promptInstall();
      button.disabled = false;
      if (accepted) ui.game.msg('Open A-Worthy from your home screen or apps list once installation finishes.', 'level');
      if (accepted !== null || !button.isConnected) return;
    }
    ui.openModal(installTitle, body => { body.innerHTML = guideHTML(desktop); });
  });
  refresh();
  return onInstallChange(refresh);
}
