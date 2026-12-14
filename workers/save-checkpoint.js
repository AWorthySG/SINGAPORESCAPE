import { stageCheckpoint, forgetCheckpoint } from '../src/game/saveJournal.js';

// The page compares detached sections with the last acknowledged snapshot.
// Preserve field order, including savedAt near the
// start of the record, so the upload timer can still read just the header.
let previous = null;
function encode(data, reuse, id, owner, cache) {
  const parts = [];
  const next = { id, owner, values: Object.create(null) };
  for (const key of Object.keys(data)) {
    let value;
    if (reuse?.keys.includes(key)) {
      if (previous?.owner !== owner || previous.id !== reuse.id || !previous.values[key]) {
        throw new Error('Expired save sections');
      }
      value = previous.values[key];
    } else value = JSON.stringify(data[key]);
    if (value === undefined) continue;
    if (cache.includes(key)) next.values[key] = value;
    parts.push(JSON.stringify(key) + ':' + value);
  }
  previous = next;
  return '{' + parts.join(',') + '}';
}

self.onmessage = async ({ data: message }) => {
  const { id, owner, data, base, sync, reuse, cache = ['bank', 'inventory'] } = message;
  if (message.done) { await forgetCheckpoint(owner, id); return; }
  try {
    const raw = encode(data, reuse, id, owner, cache);
    const staged = await stageCheckpoint({ owner, id, base, sync, raw });
    self.postMessage({ id, raw, staged: !!staged });
  } catch { self.postMessage({ id, failed: true }); }
};
