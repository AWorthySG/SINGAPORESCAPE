// This preference belongs to a browser installation, never to an exported save.
// Ask for permission only in the tap handler. iOS requires a Home Screen app.
import { ACCOUNT_KEY, cloud } from '../game/cloud.js';

const DEVICE_KEY = 'singaporescape:awayAlerts';
const description = 'Get an alert when away progress finishes or pauses. Only the last device you enable receives alerts, until your login expires.';
function readDevice() {
  try { return JSON.parse(localStorage.getItem(DEVICE_KEY)); }
  catch { return null; }
}

function request(account, op, device, subscription, filter) {
  return cloud().api.call('away', {
    method: 'POST', token: account.token, keepalive: op === 'disable',
    body: { action: 'push', op, device, subscription, filter },
  });
}

async function removeDevice(account, saved) {
  if (saved?.device !== readDevice()?.device || !saved) return;
  // Start revocation synchronously so an immediate logout reload can finish it.
  const remote = account?.username === saved.username && request(account, 'disable', saved.device);
  const reg = await navigator.serviceWorker.getRegistration();
  if (readDevice()?.device !== saved.device) return;
  const sub = await reg?.pushManager.getSubscription();
  const notices = await reg?.getNotifications?.({ tag: 'awa-away' }).catch(() => []);
  for (const notification of notices || []) notification.close();
  try { await navigator.clearAppBadge?.(); } catch { /* Notification badges are optional. */ }
  const stopped = !sub || await sub.unsubscribe().catch(() => false);
  const result = await remote;
  if (!stopped && !result?.ok) throw new Error('Reconnect to turn off alerts, or block notifications in your browser.');
  if (readDevice()?.device === saved.device) localStorage.removeItem(DEVICE_KEY);
}

export function mountAwayPush(ui, group, index) {
  const button = group.appendChild(document.createElement('button'));
  button.type = 'button';
  button.className = 'set-act set-wide';
  button.textContent = 'Away alerts';
  button.disabled = true;
  const hint = group.appendChild(document.createElement('p'));
  hint.className = 'set-hint';
  hint.setAttribute('aria-live', 'polite');
  index('Away alerts and push notifications', button);
  if (!globalThis.isSecureContext || !navigator.serviceWorker || !globalThis.PushManager || !globalThis.Notification) {
    hint.textContent = 'This browser cannot receive alerts here. On iPhone or iPad, add the game to your Home Screen and open it there.';
    return () => {};
  }

  const choices = group.appendChild(document.createElement('label'));
  choices.className = 'set-row graphics-control';
  choices.hidden = true;
  choices.innerHTML = '<span class="set-lbl">Notify me</span><select aria-label="Away alert events"><option value="all">All outcomes</option><option value="attention">Needs attention</option><option value="finished">Completion or time limit</option></select><span class="set-desc">Needs attention covers a full bag, missing supplies, defeat or an interruption.</span>';
  const picker = choices.querySelector('select');
  let filter = 'all';
  const sync = cloud();
  let account = sync.account;
  let enabled = false;
  let busy = false;
  function render(message) {
    choices.hidden = !enabled;
    choices.style.display = enabled ? '' : 'none';
    picker.value = filter;
    picker.disabled = busy;
    const blocked = Notification.permission === 'denied';
    button.disabled = busy || !account || (!enabled && blocked);
    button.textContent = enabled ? 'Turn off away alerts' : 'Turn on away alerts';
    hint.textContent = message || (!account ? 'Log in to receive alerts.' : blocked
      ? 'Allow notifications in your browser or device settings to receive alerts.' : description);
  }

  async function refresh() {
    const saved = readDevice();
    enabled = false;
    if (!saved || !account) return render();
    if (saved.username !== account.username || Notification.permission !== 'granted') {
      await removeDevice(account, saved);
      return render();
    }
    const reg = await navigator.serviceWorker.getRegistration();
    const sub = await reg?.pushManager.getSubscription();
    const status = await request(account, 'status', saved.device);
    if (saved.device !== readDevice()?.device) return;
    if (!status.ok) {
      enabled = true; // Keep the option to unsubscribe even when offline.
      return render('Could not confirm delivery. Reconnect to manage your alerts.');
    }
    enabled = !!sub && status.data.enabled;
    filter = status.data.filter || 'all';
    if (!enabled) await removeDevice(account, saved);
    render();
  }

  async function enable(current) {
    const permission = await Notification.requestPermission();
    if (permission !== 'granted') return render('Notifications were not allowed. You can change this in your device settings.');
    const reg = await navigator.serviceWorker.getRegistration();
    if (!reg?.active) throw new Error('The game is still installing. Please try again in a moment.');
    const result = await request(current, 'key');
    if (!result.ok) throw new Error(result.error);
    const key = result.data.publicKey.replace(/-/g, '+').replace(/_/g, '/');
    const applicationServerKey = Uint8Array.from(atob(key), (ch) => ch.charCodeAt(0));
    if (!sync.currentSession(current)) throw new Error('Please log in again.');
    const existing = await reg.pushManager.getSubscription();
    if (existing) await existing.unsubscribe(); // Never reuse another login's endpoint.
    const sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey });
    const device = Array.from(crypto.getRandomValues(new Uint8Array(16)), (n) => n.toString(16).padStart(2, '0')).join('');
    try {
      if (!sync.currentSession(current)) throw new Error('Please log in again.');
      localStorage.setItem(DEVICE_KEY, JSON.stringify({ device, username: current.username }));
      const response = await request(current, 'enable', device, sub.toJSON());
      if (!response.ok) throw new Error(response.error);
      if (!sync.currentSession(current) || readDevice()?.device !== device) {
        await request(current, 'disable', device);
        return;
      }
      enabled = true;
      filter = 'all';
      render();
    } catch (error) {
      await sub.unsubscribe().catch(() => {});
      if (readDevice()?.device === device) localStorage.removeItem(DEVICE_KEY);
      throw error;
    }
  }

  picker.addEventListener('change', async () => {
    const saved = readDevice();
    if (!enabled || busy || !saved || !account || saved.username !== account.username) return;
    const choice = picker.value;
    busy = true;
    picker.disabled = button.disabled = true;
    const response = await request(account, 'filter', saved.device, undefined, choice);
    busy = false;
    if (response.ok) filter = response.data.filter;
    render(response.ok ? 'Alert preferences saved.' : 'Could not save your preference. Please reconnect.');
  });

  button.addEventListener('click', async () => {
    if (busy || !account) return;
    busy = true;
    render('Updating alerts…');
    try {
      if (enabled) {
        await removeDevice(account, readDevice());
        enabled = false;
        render();
      } else await enable(account);
    } catch (error) {
      render(error.name === 'Error' ? error.message : 'Could not update alerts. Allow notifications and site storage, then try again.');
    } finally {
      busy = false;
      render(hint.textContent);
    }
  });

  function updateAccount(next) {
    if (account === next) return;
    const saved = readDevice();
    if (saved && saved.username === account?.username) removeDevice(account, saved).catch(() => {});
    account = next;
    enabled = false;
    render();
  }
  const stop = sync.onChange(() => updateAccount(sync.account));
  const storage = (event) => {
    if (event.key === ACCOUNT_KEY) updateAccount(null);
    if (event.key === DEVICE_KEY && !busy && account) refresh().catch(() => render());
  };
  window.addEventListener('storage', storage);
  refresh().catch(() => render('Reconnect to manage alerts.'));
  return () => { stop(); window.removeEventListener('storage', storage); };
}
