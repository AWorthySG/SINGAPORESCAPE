// save.js always reads and writes SAVE_KEY. Only inactive accounts need a
// separate copy. Keep the save text intact, including saves from older builds.
import { SAVE_KEY } from '../config.js';

export const ACCOUNT_OWNER_KEY = SAVE_KEY + ':owner';
export const SYNC_KEY = 'singaporescape:cloud-sync';
const archiveKey = (user) => SAVE_KEY + ':account:' + user;
const nameOf = (name) => typeof name === 'string' ? name.trim().toLowerCase() : '';

export function ownsAccountSave(username) {
  const user = nameOf(username);
  try { return !!user && localStorage.getItem(ACCOUNT_OWNER_KEY) === user; }
  catch { return false; }
}

// Verify each change before touching the other copy. Some browsers can
// expose localStorage but refuse writes in private browsing.
function put(store, key, text) {
  if (store.getItem(key) === text) return;
  if (text === null) store.removeItem(key);
  else store.setItem(key, text);
  if (store.getItem(key) !== text) throw new Error('Storage refused a change.');
}

function readArchive(store, user, required = false) {
  const raw = store.getItem(archiveKey(user));
  if (raw === null && !required) return { save: null, sync: null };
  const data = JSON.parse(raw);
  if (data?.user !== user || (data.save !== null && typeof data.save !== 'string')
      || (data.sync !== null && (typeof data.sync !== 'string' || nameOf(JSON.parse(data.sync)?.user) !== user))) {
    throw new Error('Unknown save owner.');
  }
  return data;
}

// Undo writes in reverse order so each intermediate state fits the quota.
function rollback(store, owner, { save, sync }) {
  put(store, SAVE_KEY, save);
  put(store, SYNC_KEY, sync);
  put(store, ACCOUNT_OWNER_KEY, owner);
}

/** Select before loading the game or syncing. An unclaimed guest character
 *  goes to its first login. Old installations may only have the sync record. */
export function selectAccountSave(username) {
  const user = nameOf(username);
  if (!/^[a-z0-9_]+$/.test(user)) throw new Error('Please sign in again to open your save.');
  try {
    const store = globalThis.localStorage;
    let key = store.getItem(ACCOUNT_OWNER_KEY);
    // A closed tab may have left a switch unfinished. Both archives are
    // still in place, so put the old account back before trying again.
    if (key?.startsWith('!')) {
      key = key.slice(1);
      rollback(store, key, readArchive(store, key, true));
      store.removeItem(archiveKey(key));
    }
    const sync = store.getItem(SYNC_KEY);
    const owner = key ?? (sync === null ? null : nameOf(JSON.parse(sync)?.user));
    if (owner === null || owner === user) {
      put(store, ACCOUNT_OWNER_KEY, user);
      return true;
    }
    if (!owner || (sync !== null && nameOf(JSON.parse(sync)?.user) !== owner)) throw new Error('Unknown save owner.');

    const next = readArchive(store, user);
    const current = { user: owner, save: store.getItem(SAVE_KEY), sync };
    // Always replace the archive, even after a deletion. A stale copy must
    // never bring back a character the player cleared on this device.
    put(store, archiveKey(owner), JSON.stringify(current));
    const switching = '!' + owner;  // neither account may save during the move
    try {
      put(store, ACCOUNT_OWNER_KEY, switching);
      put(store, SYNC_KEY, next.sync);
      put(store, SAVE_KEY, next.save);
      put(store, ACCOUNT_OWNER_KEY, user);
    } catch (err) {
      if (store.getItem(ACCOUNT_OWNER_KEY) === switching) rollback(store, key, current);
      if (store.getItem(ACCOUNT_OWNER_KEY) === key) store.removeItem(archiveKey(owner));
      throw err;
    }
    // Already committed. If cleanup fails the active slot still wins.
    try { store.removeItem(archiveKey(user)); } catch {}
    return true;
  } catch {
    throw new Error('Could not safely open your save. Allow site storage and make sure this device has enough free space, then try again.');
  }
}
