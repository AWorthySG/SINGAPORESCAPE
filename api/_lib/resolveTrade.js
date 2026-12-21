import { HttpError } from './http.js';
import { keys } from './store.js';

// Once a client has sent its approval ticket, never resume from an
// unconfirmed local snapshot. The exchange and this cancellation both
// require the same revision, so even a late request cannot spend it twice.
export async function resolveTrade({ store }, { username }, { id, baseRev }) {
  if (typeof id !== 'string' || !/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/.test(id) ||
      !Number.isSafeInteger(baseRev) || baseRev < 1 || baseRev >= Number.MAX_SAFE_INTEGER)
    throw new HttpError(400, 'Invalid trade reference.', 'bad_reference');
  for (let attempt = 0; attempt < 2; attempt++) {
    const [revision, raw, data] = await store.mget([keys.rev(username), keys.meta(username), keys.data(username)]);
    const rev = Number(revision);
    const meta = raw && JSON.parse(raw);
    if (!meta || !data || meta.away || meta.deleted || meta.rev !== rev) return { reload: true };
    if (rev === baseRev) {
      const next = JSON.stringify({ ...meta, rev: rev + 1, voidTrade: id });
      const result = await store.saveCas(username, rev, next, data);
      if (result.ok) return { committed: false, rev: rev + 1 };
      continue;
    }
    if (rev !== baseRev + 1) return { reload: true };
    if (meta.voidTrade === id) return { committed: false, rev };
    const save = JSON.parse(data);
    if (!meta.tradeSeal || save?.tradeSeal !== meta.tradeSeal || save.tradeReceipts?.[0]?.id !== id) return { reload: true };
    const { inventory, bank, tradeSeal, tradeReceipts, savedAt } = save;
    return { committed: true, rev, inventory, bank, tradeSeal, tradeReceipts, savedAt };
  }
  return { reload: true };
}
