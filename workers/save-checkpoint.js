import { stageCheckpoint, forgetCheckpoint } from '../src/game/saveJournal.js';

// The page compares the detached bank and inventory slots with the last
// acknowledged snapshot. Preserve field order, including savedAt near the
// start of the record, so the upload timer can still read just the header.
let previous = null;
function encode(data, reuse, id) {
  const parts = [];
  const next = { id };
  for (const key of Object.keys(data)) {
    let value;
    if (reuse?.keys.includes(key)) {
      if (previous?.id !== reuse.id || !previous[key]) throw new Error('Expired save sections');
      value = previous[key];
    } else value = JSON.stringify(data[key]);
    if (value === undefined) continue;
    if (key === 'bank' || key === 'inventory') next[key] = value;
    parts.push(JSON.stringify(key) + ':' + value);
  }
  previous = next;
  return '{' + parts.join(',') + '}';
}

self.onmessage = async ({ data: message }) => {
  const { id, owner, data, base, sync, reuse } = message;
  if (message.done) { await forgetCheckpoint(owner, id); return; }
  try {
    const raw = encode(data, reuse, id);
    const staged = await stageCheckpoint({ owner, id, base, sync, raw });
    self.postMessage({ id, raw, staged: !!staged });
  } catch { self.postMessage({ id, failed: true }); }
};
