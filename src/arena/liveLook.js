// The cosmetics a player shows in live PvP: a ladder title, a name-pill
// badge and a portrait frame (ids such as 'title-gold', see
// describeCosmetic in liveRanked.js). Cosmetic only, kept on this device.
// The ladder panel (src/ui/liveLadder.js) offers only what the ladder says
// the account has earned.
const KEY = 'ss-live-look';
const SLOTS = ['title', 'badge', 'frame'];
const local = () => { try { return globalThis.localStorage || null; } catch { return null; } };

/** What the player has equipped: { title?, badge?, frame? }. */
export function getEquippedLook(storage = local()) {
  let saved = null;
  try { saved = JSON.parse(storage?.getItem(KEY) || 'null'); } catch { /* unreadable */ }
  const look = {};
  if (saved && typeof saved === 'object') {
    for (const slot of SLOTS) if (typeof saved[slot] === 'string' && saved[slot]) look[slot] = saved[slot];
  }
  return look;
}

/** Change some slots ({ title: 'title-gold' }); null or '' takes one off.
 *  Returns the new look. */
export function setEquippedLook(patch, storage = local()) {
  const look = getEquippedLook(storage);
  for (const slot of SLOTS) {
    if (!patch || !(slot in patch)) continue;
    if (typeof patch[slot] === 'string' && patch[slot]) look[slot] = patch[slot];
    else delete look[slot];
  }
  try { storage?.setItem(KEY, JSON.stringify(look)); } catch { /* private mode */ }
  return look;
}
