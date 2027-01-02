// Player accounts and cloud saves, the browser side.
//
// Sign-in and save selection finish before main.js builds a playable world.
// A device save (save.js) and a cloud copy (api/save) let the same character
// be carried to another phone or computer:
//  - On boot (before the game is built) and on logging in, the save on this
//    device is compared with the cloud's. When only one side has moved on since
//    they last matched, it is copied over quietly; when both have, the player
//    chooses which to keep (decideSync below).
//  - While signed in, a changed save is uploaded at most once a minute, from a
//    timer that only reads what the game already stored, so the frame loop
//    never waits on it. Leaving the page sends a last copy with fetch keepalive.
//  - Offline or failing uploads retry quietly, further apart each time.
//
// Nothing here runs unless main.js calls it, so headless tests never touch it,
// and every call answers "unavailable" when there is no API (npm start).
import { browserEdition, desktopApp, phoneSolo, privateEdition } from '../core/privateEdition.js';
import { SAVE_KEY } from '../config.js';
import { CLASS_BY_ID } from '../data/classes.js';
import { Skills } from './skillset.js';
import { clearSave, importSaveData, ownsCurrentSave, recoverAutosave, saveGame, suppressSaves, uploadFields } from './save.js';
import { ownsAccountSave, selectAccountSave, SYNC_KEY } from './accountsave.js';

export const ACCOUNT_KEY = 'singaporescape:account';     // { token, username, email }
export const UPLOAD_EVERY_MS = 60_000;            // at most one upload a minute
export const CHECK_EVERY_MS = 10_000;             // how often the timer looks for a newer save
export const KEEPALIVE_MAX = 60 * 1024;           // browsers cap a keepalive body at 64 KB

function storage() {
  try { return typeof localStorage !== 'undefined' ? localStorage : null; } catch { return null; }
}
function readJson(key) {
  try { return JSON.parse(storage()?.getItem(key) || 'null'); } catch { return null; }
}
function writeJson(key, v) {
  try { if (v == null) storage()?.removeItem(key); else storage()?.setItem(key, JSON.stringify(v)); } catch { /* storage blocked */ }
}

/** What a save holds, in the few numbers shown when choosing between two. */
export function saveSummary(data) {
  if (!data || typeof data !== 'object') return null;
  let totalLevel = 0, totalXp = 0;
  try {
    const sk = new Skills(null, () => CLASS_BY_ID[data.jobClass]?.style === 'dance');
    sk.loadSave(data);
    totalLevel = sk.totalLevel(); totalXp = Math.floor(sk.totalXp());
  } catch { /* an odd save still gets a summary */ }
  const quests = data.quests && typeof data.quests === 'object' ? Object.values(data.quests).filter((q) => q?.state === 'done').length : 0;
  return {
    name: typeof data.player?.name === 'string' ? data.player.name.slice(0, 24) : null,
    jobClass: typeof data.jobClass === 'string' ? data.jobClass : null,
    totalLevel, totalXp, quests,
    playMs: typeof data.playMs === 'number' ? Math.floor(data.playMs) : 0,
    savedAt: typeof data.savedAt === 'number' ? data.savedAt : 0,
    ...(data.tradeSeal ? { tradeSeal: data.tradeSeal } : {}),
  };
}

/** The save's own time stamp, read from the start of the stored text (snapshot
 *  writes it second) so the timer needn't parse the whole save to check it. */
export function rawSavedAt(raw) {
  const m = /"savedAt":(\d+)/.exec(String(raw || '').slice(0, 200));
  return m ? Number(m[1]) : 0;
}

/**
 * What to do with this device's save and the cloud's:
 *   local: { savedAt } or null (no save here)
 *   cloud: { rev, summary: { savedAt } } (rev 0: nothing in the cloud yet)
 *   last:  { rev, savedAt } the save both last agreed on, for this account, or null
 * Returns 'none' (in step), 'link' (the same save on both: just remember it),
 * 'upload', 'download', or 'choose' (both changed: ask the player).
 */
export function decideSync({ local, cloud, last }) {
  if (!cloud || !cloud.rev) return local ? 'upload' : 'none';
  if (cloud.deleted) {
    if (!local) return 'none';
    // Only a device which already acknowledged the reset can have a new
    // character to upload. Preserve unsynced progress for an explicit choice.
    if (last?.rev === cloud.rev && last.savedAt === 0) return 'upload';
    return local.savedAt === last?.savedAt ? 'download' : 'choose';
  }
  // A completed trade changed two accounts. A stale or imported device
  // checkpoint cannot win by timestamp, even if both saves moved on.
  if (!local || local.tradeSeal !== cloud.tradeSeal) return 'download';
  if (cloud.summary?.savedAt && cloud.summary.savedAt === local.savedAt) return 'link';
  if (last) {
    if (cloud.rev === last.rev) return local.savedAt === last.savedAt ? 'none' : 'upload';
    if (local.savedAt === last.savedAt) return 'download';   // only the cloud moved on
  }
  return 'choose';
}

// ---------------- The API ----------------
/** Thin wrapper over fetch: never throws; says whether the server answered,
 *  the network failed (offline) or there is no accounts API here at all. */
export class CloudApi {
  constructor({ base = 'api/', fetchImpl = globalThis.fetch?.bind(globalThis), timeoutMs = 12000 } = {}) {
    this.base = base; this.fetch = fetchImpl; this.timeoutMs = timeoutMs;
  }
  /** -> { ok, status, data, offline, unavailable, error } */
  async call(path, { method = 'GET', body, token, keepalive = false, timeoutMs = this.timeoutMs } = {}) {
    if (!this.fetch) return { ok: false, unavailable: true, error: 'Accounts unavailable here.' };
    const headers = {};
    if (body !== undefined) headers['Content-Type'] = 'application/json';
    if (token) headers.Authorization = `Bearer ${token}`;
    const ctl = typeof AbortController === 'function' ? new AbortController() : null;
    const timer = ctl && timeoutMs ? setTimeout(() => ctl.abort(), timeoutMs) : null;
    let res;
    try {
      res = await this.fetch(this.base + path, {
        method, headers, keepalive, signal: ctl?.signal, cache: 'no-store', credentials: 'same-origin',
        body: body === undefined ? undefined : typeof body === 'string' ? body : JSON.stringify(body),
      });
    } catch {
      return { ok: false, offline: true, error: 'Offline: could not reach the server.' };
    } finally { if (timer) clearTimeout(timer); }
    const type = res.headers?.get?.('content-type') || '';
    let data = null;
    if (type.includes('json')) { try { data = await res.json(); } catch { data = null; } }
    // No JSON (a 404 page from a plain static server): there is no API here.
    if (!data || res.status === 404) return { ok: false, status: res.status, unavailable: true, error: 'Accounts unavailable here.' };
    if (res.status === 503) return { ok: false, status: 503, unavailable: true, data, error: data.error || 'Accounts unavailable here.' };
    if (res.status >= 500) return { ok: false, status: res.status, offline: true, data, error: data.error || 'The server had a problem.' };
    return { ok: res.ok, status: res.status, data, error: res.ok ? null : data.error || `Request failed (${res.status}).` };
  }
}

// ---------------- Sync ----------------
export const STATUS_TEXT = {
  guest: 'Log in or create an account to play.',
  checking: 'Checking your cloud save…',
  pending: 'Saving to cloud…',
  synced: 'Saved to cloud ✓',
  offline: 'Offline: saved on this device',
  conflict: 'Your cloud save is different: choose which to keep.',
  signedOut: 'Signed out: please log in again.',
  unavailable: 'Accounts unavailable here.',
  error: 'Cloud save failed: your progress is still saved on this device.',
};

// Fetch keepalive is limited to roughly 64 KiB per page. On a large save
// include only fields changed since this exact cloud acknowledgement. Never
// diff against a timestamp guess, an export or another account's character.
function handoffBody(raw, baseRev, automatic, baseline) {
  const request = { action: 'park', baseRev, automatic };
  if (automatic && raw.length > KEEPALIVE_MAX / 2 && baseline?.rev === baseRev) {
    const current = JSON.parse(raw);
    const old = JSON.parse(baseline.raw);
    const fields = Object.create(null);
    for (const [key, value] of Object.entries(current)) {
      if (JSON.stringify(value) !== JSON.stringify(old[key])) fields[key] = value;
    }
    if (current.tradeSeal) fields.tradeSeal = current.tradeSeal;
    const removed = Object.keys(old).filter(key => !Object.hasOwn(current, key));
    return JSON.stringify({ ...request, delta: { fields, removed } });
  }
  // The usual case needs no parse, summary calculation or second encoding.
  return JSON.stringify(request).slice(0, -1) + ',"save":' + raw + '}';
}

export class CloudSync {
  constructor({ api = new CloudApi(), now = () => Date.now(), reload = () => globalThis.location?.reload() } = {}) {
    this.api = api; this.now = now; this.reload = reload;
    this.account = readJson(ACCOUNT_KEY);
    if (!this.account?.token) this.account = null;
    this.expiresAt = 0;
    this.status = this.account ? 'checking' : 'guest';
    this.detail = null;          // a message to show with the status
    this.choice = null;          // { local, cloud } while the player must choose
    this.available = null;       // null unknown, true / false once probed
    this.game = null;
    this._listeners = new Set();
    this._lastTry = -Infinity; this._fails = 0; this._busy = false; this._timer = null;
    this._paused = false;
    this._leaveFlushed = false;
  }

  get signedIn() { return !!this.account; }
  get canPlay() { return !!this.account && this.expiresAt > this.now(); }
  currentSession(account = this.account) {
    return !!account && this.account === account && readJson(ACCOUNT_KEY)?.token === account.token &&
      ownsAccountSave(account.username);
  }
  /** The last save both sides agreed on, for the account signed in (any tab). */
  get last() { const l = readJson(SYNC_KEY); return l && l.user === this.account?.username ? l : null; }
  _remember(rev, savedAt) { writeJson(SYNC_KEY, { user: this.account.username, rev, savedAt }); }

  onChange(fn) { this._listeners.add(fn); return () => this._listeners.delete(fn); }
  _set(status, detail = null) {
    const changed = status !== this.status || detail !== this.detail;
    this.status = status; this.detail = detail;
    if (changed) for (const fn of this._listeners) { try { fn(this); } catch (e) { console.error(e); } }
  }
  statusText() {
    const text = this.detail && this.status !== 'synced' ? this.detail : STATUS_TEXT[this.status] || '';
    if (!privateEdition) return text;
    return ({ synced: 'Saved to this computer ✓', checking: 'Reading your local profile…', pending: 'Saving to your local profile…',
      offline: 'Launcher offline · Saved in this browser', conflict: 'The two local copies differ. Choose which to keep.' })[this.status]
      || text.replace(/cloud/gi, 'local profile');
  }

  localSave(raw = storage()?.getItem(SAVE_KEY)) {
    if (!raw) return null;
    try { const data = JSON.parse(raw); return { raw, data, summary: saveSummary(data) }; } catch { return null; }
  }

  // ---- Accounts ----
  /** Is there an accounts API here? (A plain static server has none.) */
  async probe() {
    const r = await this.api.call('auth', { method: 'POST', body: { action: 'ping' } });
    this.available = !r.unavailable && !r.offline ? true : r.unavailable ? false : this.available;
    if (r.unavailable) this.unavailableReason = r.error;
    return r;
  }

  async _auth(body) {
    const r = await this.api.call('auth', { method: 'POST', body });
    if (r.unavailable) { this._fails++; this.available = false; this.unavailableReason = r.error; }
    if (!r.ok) return { ok: false, error: r.error, code: r.data?.code };
    if (!r.data?.token || !r.data.username) return { ok: false, error: 'Could not confirm your account. Please try again.' };
    this.available = true;
    this.choice = null;
    this.expiresAt = 0;
    this.account = { token: r.data.token, username: r.data.username, email: r.data.email || null };
    writeJson(ACCOUNT_KEY, this.account);
    this._fails = 0;
    return { ok: true, data: r.data };
  }
  signup(username, password, email, options) { return this._withSync(this._auth({ action: 'signup', username, password, email: email || undefined }), options); }
  login(username, password, options) { return this._withSync(this._auth({ action: 'login', username, password }), options); }
  recover(username, recoveryCode, newPassword, options) { return this._withSync(this._auth({ action: 'recover', username, recoveryCode, newPassword }), options); }
  async _withSync(p, { deferSync = false } = {}) {
    const r = await p;
    // New players must have a chance to keep the one-time recovery code
    // before a cloud save can change what will load on this device.
    if (r.ok && !deferSync) {
      selectAccountSave(this.account.username);
      await this.sync();
    }
    return r;
  }

  logout() { this._signedOut('guest'); }
  _signedOut(status = 'signedOut') {
    // A tab whose login has been replaced must never erase a newer login
    // or write its old character over the new player's save.
    if (this.currentSession() && this.game && !this.game.pendingStyleChoice) {
      try {
        this.game.collectLoot(true);
        if (saveGame(this.game) && status === 'guest') this.flushOnLeave();
      } catch { /* A failed checkpoint must not prevent sign-out. */ }
    }
    if (readJson(ACCOUNT_KEY)?.token === this.account?.token) writeJson(ACCOUNT_KEY, null);
    this.account = null; this.choice = null;
    this.expiresAt = 0;
    this._set(status);
  }

  // ---- Comparing and copying ----
  /** A cached token is a hint only. Verify it against the server before
   *  selecting a local save, then resolve any conflict before allowing play. */
  async boot() {
    const account = this.account;
    this.expiresAt = 0;
    if (!account) return false;
    this._set('checking');
    try {
      const r = await this.api.call('auth', { method: 'POST', body: { action: 'me', includeSaveHead: true }, token: account.token });
      if (this.account !== account) return false;
      if (!r.ok) return this._failed(r);
      const { username, email, expiresAt } = r.data;
      if (!username || username !== account.username || !Number.isFinite(expiresAt) || expiresAt <= this.now()) {
        this._signedOut();
        return false;
      }
      if (readJson(ACCOUNT_KEY)?.token !== account.token) {
        this._set('error', 'Your login changed or could not be stored. Allow site storage and reload to sign in.');
        return false;
      }
      account.email = email || null;
      this.available = true;
      selectAccountSave(username);
      await this.sync({ booting: true, head: r.data.head });
      if (!this.currentSession(account) || this.status !== 'synced' || this.choice) return false;
      this.expiresAt = expiresAt;
      return this.canPlay;
    } catch (error) {
      this._set('error', error?.message || 'Could not open your save. Please try again.');
      return false;
    }
  }

  /** Compare the two saves and act on decideSync. */
  async sync({ booting = false, head } = {}) {
    if (!this.account) return 'guest';
    if (this._deleting) return false;
    this._set('checking');
    const account = this.account;
    const r = head ? { ok: true, data: head } : await this.api.call('save?meta=1', { token: account.token });
    if (!this.currentSession(account)) return false;
    if (!r.ok) return this._failed(r);
    if (!Number.isSafeInteger(r.data?.rev) || r.data.rev < 0) {
      this._set('error', 'Could not read your cloud save. Please try again.');
      return false;
    }
    this.available = true;
    if (r.data.deleted && this.last?.rev > r.data.rev) {
      this._set('error', 'A newer save is open in another tab. Reload to continue.');
      return false;
    }
    if (!this.game && !r.data.parked && !r.data.awayOrigin && !r.data.deleted) {
      await recoverAutosave(account.username, () => this.currentSession(account));
      if (!this.currentSession(account)) return false;
    }
    const local = this.localSave();
    const cloud = r.data;
    let what = decideSync({ local: local?.summary, cloud, last: this.last });
    // Server ticks legitimately change the revision without a device upload.
    // An interrupted handoff may even have lost its original acknowledgement.
    if (cloud.awayOrigin && local?.data.awayWork && cloud.awayOrigin === local.summary.savedAt) what = 'download';
    if (cloud.parked) what = what === 'choose' || what === 'upload' ? 'choose' : 'download';
    if (what === 'none' || what === 'link') { this._remember(cloud.rev, cloud.summary?.savedAt || local?.summary.savedAt || 0); this._set('synced'); }
    else if (what === 'upload') await this.uploadNow();
    else if (what === 'download') await this.takeCloud({ booting, parked: cloud.parked });
    else { this.choice = { local: local.summary, cloud }; this._set('conflict'); }
    return what;
  }

  /** Replace this device's save with the cloud's (the one here is kept as the
   *  usual import backup). Reloads the page when a game is already running. */
  async takeCloud({ booting = false, parked = this.choice?.cloud?.parked } = {}) {
    const account = this.account;
    if (!this.currentSession(account)) return false;
    const raw = storage()?.getItem(SAVE_KEY);
    let r = parked ? { ok: true, data: { parked } } : await this.api.call('save', { token: account.token });
    if (!this.currentSession(account)) return false;
    if (r.ok && r.data.parked) {
      r = await this.api.call('away', { method: 'POST', token: account.token, timeoutMs: 24000,
        body: { action: 'resume', session: r.data.parked } });
    }
    if (!this.currentSession(account)) return false;
    if (!r.ok) return this._failed(r);
    const { save, rev } = r.data;
    if (r.data.deleted) {
      if (!Number.isSafeInteger(rev) || rev < 1 || this.last?.rev > rev ||
          storage()?.getItem(SAVE_KEY) !== raw || (this.game && !ownsCurrentSave(raw))) {
        this._set('error', 'Your device save changed. Reload before starting over.');
        return false;
      }
      // The cloud can be reset between the comparison and the download.
      // Choosing a different cloud character never authorises deleting an
      // unsynced copy if the cloud character has since disappeared.
      const local = this.localSave(raw)?.summary;
      if (local && !(this.choice?.cloud?.deleted && this.choice.cloud.rev === rev) &&
          decideSync({ local, cloud: r.data, last: this.last }) !== 'download') {
        this.choice = { local, cloud: r.data };
        this._set('conflict');
        return false;
      }
      return this._applyReset(rev, booting);
    }
    if (!save) { this.choice = null; return this.uploadNow(); }
    const imp = importSaveData(save);
    if (!imp.ok) { this._set('error', imp.error); return false; }
    this._remember(rev, typeof save.savedAt === 'number' ? save.savedAt : 0);
    this.awayReport = r.data.awayReport || null;
    this._baseline = { account, rev, raw: JSON.stringify(save) };
    this.choice = null;
    this._set('synced');
    // Before the game is built it simply loads the new save: saving carries on.
    if (booting && !this.game) suppressSaves(false);
    else this.reload();
    return true;
  }

  /** Keep this device's save: upload it over whatever the cloud holds. */
  async keepDevice() {
    const rev = this.choice?.cloud?.rev;
    this.choice = null;
    return this.uploadNow({ baseRev: rev });
  }

  _applyReset(rev, booting = false) {
    suppressSaves();
    try {
      clearSave();
      if (storage()?.getItem(SAVE_KEY) !== null) throw new Error();
    } catch {
      this._set('error', 'Cloud character deleted. Allow site storage and reload to finish clearing this device.');
      return false;
    }
    this._remember(rev, 0);
    this.choice = this._baseline = this._uncertain = this.awayReport = null;
    this._set('synced');
    if (booting && !this.game) suppressSaves(false);
    else this.reload();
    return true;
  }

  /** Delete only the revision this character last synced. Leave the account
   * signed in so the class picker can start a new character on the same login. */
  async deleteCharacter() {
    const account = this.account;
    const changed = 'Your session or save changed. Reload and try again.';
    if (!this.canPlay || !this.currentSession(account)) return changed;
    if (this._busy || this._handingOff || this.choice || this.status === 'checking') {
      return 'Finish syncing your save in Account before deleting your character.';
    }
    const raw = storage()?.getItem(SAVE_KEY), baseRev = this.last?.rev;
    if (!Number.isSafeInteger(baseRev) || baseRev < 0 || !ownsCurrentSave(raw)) return changed;
    this._deleting = this._busy = true;
    suppressSaves();
    const owns = () => this.currentSession(account) && storage()?.getItem(SAVE_KEY) === raw && this.last?.rev === baseRev;
    let committed = false;
    try {
      let reply = await this.api.call('save', { method: 'DELETE', token: account.token,
        body: { baseRev, confirm: 'delete-character' } });
      if (!owns()) return changed;
      if (reply.offline) {
        // A timeout can hide a successful deletion. Re-read, never retry
        // the destructive action against a different revision.
        reply = await this.api.call('save?meta=1', { token: account.token });
        if (!owns()) return changed;
      }
      if (!reply.ok || reply.data?.deleted !== true || reply.data.rev !== baseRev + 1) {
        if (reply.status === 409) return 'Your cloud save changed. Reload to sync before trying again.';
        if (reply.status === 401) return 'Sign in again before deleting your character.';
        return 'Could not confirm deletion. Check your connection and reload to sync.';
      }
      committed = true;
      return this._applyReset(reply.data.rev) ? null : this.detail;
    } finally {
      if (!committed && owns()) suppressSaves(false);
      this._busy = this._deleting = false;
    }
  }

  /** The page stays frozen until the player reconnects, including after
   *  a timeout. An accepted save may have lost its reply on the network. */
  async park(local, automatic = false) {
    const account = this.account;
    const owns = () => this.currentSession(account) && storage()?.getItem(SAVE_KEY) === local.raw;
    // Accept both a transfer checkpoint and a fully decoded localSave.
    if (!(local.hasWork ?? local.data?.awayWork) || this._busy || this.choice || !owns()) return false;
    this._handingOff = this._busy = true;
    try {
      const baseRev = this.last?.rev ?? 0;
      const body = handoffBody(local.raw, baseRev, automatic, this._baseline?.account === account ? this._baseline : null);
      const keepalive = automatic && body.length <= KEEPALIVE_MAX &&
        new TextEncoder().encode(body).byteLength <= KEEPALIVE_MAX;
      const r = await this.api.call('away', { method: 'POST', token: account.token, timeoutMs: 22000, keepalive, body });
      if (!owns()) return false;
      if (!r.ok || !r.data.parked) {
        this._set('error', r.error || 'The server did not confirm. Reconnect to sync.');
        return false;
      }
      this._remember(r.data.rev, local.savedAt ?? local.summary.savedAt);
      this._parked = { account, session: r.data.parked, rev: r.data.rev, raw: local.raw };
      this._set('synced');
      return true;
    } finally { this._busy = false; }
  }

  // A live return can only claim the exact session we transferred. Recheck
  // local ownership after the network wait as another tab may have taken over.
  async resumeParked() {
    const state = this._parked;
    const owns = () => state && this._parked === state && this.currentSession(state.account) &&
      this.canPlay && !this.choice && storage()?.getItem(SAVE_KEY) === state.raw;
    if (!owns() || this._busy) return false;
    this._busy = true;
    try {
      const reply = await this.api.call('away', { method: 'POST', token: state.account.token,
        timeoutMs: 24000, body: { action: 'resume', session: state.session } });
      if (!reply.ok || !owns()) return false;
      const { save, rev, awayReport, awayOrigin } = reply.data;
      if (!save || !Number.isSafeInteger(rev) || rev <= state.rev || !awayReport ||
          awayOrigin !== rawSavedAt(state.raw) || !importSaveData(save).ok) return false;
      this._remember(rev, save.savedAt);
      this._baseline = { account: state.account, rev, raw: JSON.stringify(save) };
      this._parked = null;
      this.awayReport = awayReport;
      this._handingOff = false;
      this._set('synced');
      return true;
    } finally { this._busy = false; }
  }

  async releaseQuickSwitch() {
    const state = this._parked;
    if (!state || !this.currentSession(state.account) || storage()?.getItem(SAVE_KEY) !== state.raw) return false;
    const { session, rev, account } = state;
    const r = await this.api.call('away', { method: 'POST', token: account.token, timeoutMs: 5000,
      body: { action: 'release', session, rev } });
    if (!r.ok || r.data.rev !== rev + 1 || !this.currentSession(account) || storage()?.getItem(SAVE_KEY) !== state.raw) return false;
    this._remember(r.data.rev, rawSavedAt(state.raw));
    this._parked = this._baseline = null;
    this._handingOff = false;
    return true;
  }

  /** Send this device's stored save now. -> true when the cloud has it. */
  async uploadNow({ baseRev, keepalive = false } = {}) {
    const account = this.account;
    if (this._deleting || this._handingOff || !this.currentSession(account)) return false;
    const raw = storage()?.getItem(SAVE_KEY);
    if (!raw || (keepalive && raw.length > KEEPALIVE_MAX)) return false;
    // The latest local checkpoint supplies just the fields needed to
    // construct the cloud header. Saves from another tab or a fresh boot
    // still go through the full parser. Never trust a timestamp alone.
    const record = uploadFields(raw);
    const summary = record ? saveSummary(record.fields) : this.localSave(raw)?.summary;
    if (!summary) return false;
    if (record) summary.quests = record.quests;
    const rev = baseRev ?? this.last?.rev ?? 0;
    // The stored text goes out as it is, wrapped, rather than re-serialised.
    const body = `{"baseRev":${rev},"summary":${JSON.stringify(summary)},"save":${raw}}`;
    // Larger saves stay on this device for the next regular upload.
    if (keepalive && (body.length > KEEPALIVE_MAX ||
      (typeof TextEncoder === 'function' && new TextEncoder().encode(body).byteLength > KEEPALIVE_MAX))) return false;
    this._busy = true; this._lastTry = this.now();
    if (!keepalive) this._set('pending');
    this._upload = this.api.call('save', { method: 'PUT', body, token: account.token, keepalive });
    const r = await this._upload;
    this.game?.performanceStats?.hitches?.note('Cloud sync');
    this._upload = null;
    this._busy = false;
    if (!this.currentSession(account)) return false;
    if (r.ok) {
      this._fails = 0;
      this._uncertain = null;
      this._remember(r.data.rev, summary.savedAt);
      this._baseline = this.game?.autoAway ? { account, rev: r.data.rev, raw } : null;
      this.available = true;
      this._set('synced');
      return true;
    }
    if (r.status === 409 && r.data.rev === rev + 1 && this._uncertain?.base === rev &&
        this._uncertain.account === account && this._uncertain.savedAt === r.data.summary?.savedAt) {
      // A dropped reply after a successful write is common on a train.
      // Compare exact save text before treating a conflicting revision as ours.
      const ack = this._uncertain;
      this._busy = true;
      const copy = await this.api.call('save', { token: account.token });
      this._busy = false;
      if (!this.currentSession(account)) return false;
      if (copy.ok && !copy.data.parked && copy.data.rev === r.data.rev && JSON.stringify(copy.data.save) === ack.raw) {
        this._remember(copy.data.rev, ack.savedAt);
        this._uncertain = null;
        this._lastTry = -Infinity;
        this._fails = 0;
        this._set('synced');
        if (!this._paused && ack.raw !== raw) this.tick();
        return true;
      }
    }
    if (r.status === 409) {
      if (r.data.rev && !r.data.deleted && r.data.tradeSeal !== summary.tradeSeal) {
        // No keep-device option for a pre-trade copy. On a page exit,
        // boot will reconcile the trade before the world opens again.
        this._uncertain = null;
        if (keepalive || storage()?.getItem(SAVE_KEY) !== raw || (this.game && !ownsCurrentSave(raw))) {
          this._set('error', 'A trade changed your save. Reopen the game to load it.');
          return false;
        }
        this._set('checking', 'Loading your updated trade history…');
        await this.takeCloud({ booting: !this.game, parked: r.data.parked });
        return false;
      }
      this.choice = { local: summary, cloud: { rev: r.data.rev, savedAt: r.data.savedAt, summary: r.data.summary,
        ...(r.data.deleted ? { deleted: true } : {}) } };
      this._set('conflict');
      return false;
    }
    if (r.offline && this._uncertain?.base !== rev) this._uncertain = { account, base: rev, raw, savedAt: summary.savedAt };
    this._failed(r);
    return false;
  }

  _failed(r) {
    if (r.status === 401) { this._signedOut(); return false; }
    if (r.unavailable) { this._fails++; this.available = false; this.unavailableReason = r.error; this._set('unavailable', r.error); return false; }
    if (r.offline) { this._fails++; this._set('offline'); return false; }
    this._fails++;
    this._set('error', r.error);
    return false;
  }

  /** After an upload fails, wait longer before the next try: 15 s, 30 s, ... 5 min. */
  retryDelay() { return this._fails ? Math.min(300_000, 15_000 * 2 ** (this._fails - 1)) : UPLOAD_EVERY_MS; }

  /** The timer's check: upload when the stored save has moved on since the last
   *  one the cloud took, at most once a minute (sooner retries after a failure
   *  back off). Cheap: reads one string, no JSON parse unless uploading. */
  tick() {
    if (this.tradePending || this._paused || !this.account || this._busy || this._handingOff || this.choice || this.status === 'checking' ||
        (!privateEdition && globalThis.navigator?.onLine === false)) return false;
    const last = this.last;
    const gap = this._fails ? this.retryDelay() : (last ? UPLOAD_EVERY_MS : 0);
    if (this.now() - this._lastTry < gap) return false;
    // A large character needn't be read from storage on every ten-second
    // poll while the previous upload's one-minute cooldown still applies.
    const raw = storage()?.getItem(SAVE_KEY);
    if (!raw || (last && rawSavedAt(raw) === last.savedAt)) return false;
    this.uploadNow();
    return true;
  }

  /** Start the background uploads once the game is running. */
  attach(game) {
    this.game = game;
    if (typeof window !== 'undefined' && !this._online) {
      this._online = () => {
        if (this.status !== 'offline' && this.status !== 'unavailable') return;
        this._lastTry = -Infinity;
        this.tick();
      };
      window.addEventListener?.('online', this._online);
    }
    this._startPoll();
  }

  _startPoll() {
    if (!this.game || this._paused || this._timer !== null || typeof setInterval !== 'function' || typeof window === 'undefined') return;
    this._timer = setInterval(() => this.tick(), CHECK_EVERY_MS);
  }

  /** Stop polling while inactive. A save request already sent can finish. */
  setPaused(paused) {
    if (paused === this._paused) return;
    this._paused = paused;
    if (paused) {
      if (this._timer !== null) clearInterval(this._timer);
      this._timer = null;
    } else {
      this._leaveFlushed = false;
      this._startPoll();
    }
  }

  /** Main calls this after saving locally. The keepalive can finish if the
   * page closes, and visibilitychange plus pagehide share a single attempt. */
  async flushOnLeave() {
    if (this.tradePending || this._leaveFlushed || !this.account || this.choice || this._busy ||
        this.status === 'checking' || this.status === 'unavailable') return false;
    const raw = storage()?.getItem(SAVE_KEY);
    if (!raw || rawSavedAt(raw) === this.last?.savedAt) return false;
    this._leaveFlushed = true;
    return this.uploadNow({ keepalive: true });
  }
}

// A separate origin hosts the static build. It uses the same device save,
// ownership checks, background journal and import/export as the main game.
// There is no server token, polling timer, remote save or secret in this build.
class BrowserSession {
  account = { username: 'browser' };
  available = false;
  status = 'device';
  expiresAt = Number.MAX_SAFE_INTEGER;
  canPlay = false;
  api = { call: async () => ({ ok: false, unavailable: true, error: 'Online play is unavailable in this edition.' }) };
  get signedIn() { return this.canPlay; }
  currentSession() { return this.canPlay && ownsAccountSave(this.account.username); }
  ownsCopy() { return this.currentSession() && ownsCurrentSave(storage()?.getItem(SAVE_KEY)); }
  statusText() { return phoneSolo ? 'Solo save on this device' : desktopApp ? 'Saved on this computer' : 'Progress stays in this browser'; }
  async boot() {
    selectAccountSave(this.account.username);
    await recoverAutosave(this.account.username, () => ownsAccountSave(this.account.username));
    this.canPlay = ownsAccountSave(this.account.username);
    return this.canPlay;
  }
  attach(game) { this.game = game; }
  onChange() { return () => {}; }
  setPaused() {}
  flushOnLeave() { return false; }
  async deleteCharacter() {
    if (!this.ownsCopy()) return 'This save changed in another tab. Reload first.';
    suppressSaves();
    try {
      clearSave();
      if (storage()?.getItem(SAVE_KEY) !== null) throw new Error();
    } catch {
      suppressSaves(false);
      return 'Allow site storage and try deleting again.';
    }
    location.reload();
  }
}

/** The one the game uses (main.js and the account screens share it). */
let shared = null;
export function cloud() { return (shared ??= browserEdition ? new BrowserSession() : new CloudSync()); }
