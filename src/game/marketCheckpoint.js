// Public boards share the same save fence and interrupted-trade recovery
// as nearby players. The world can continue while browsing, but may not
// consume or create stock between the final checkpoint and its receipt.
import { SAVE_KEY } from '../config.js';
import { ownsCurrentSave, saveGame, savesAreSuppressed, suppressSaves } from './save.js';
import { enterPvpScene, leavePvpScene } from './pvpScene.js';

export async function marketCheckpoint(game, sync, body, progress = () => {}) {
  const account = sync.account;
  const live = () => account?.token && sync.currentSession(account) && !sync.choice &&
    !sync._handingOff && !savesAreSuppressed() && game.player.alive && !game.pendingStyleChoice;
  if (!live() || sync.tradePending || game.pvpScene || game.photoMode || game.backgroundProgress ||
      game.sharedIsland?.social?.trade?.data?.trade || game.sharedIsland?.social?.party?.data?.party?.active) {
    throw new Error('Finish your current activity and sync before continuing.');
  }
  const id = crypto.randomUUID(), key = 'awa-trade-pending:' + account.username;
  const scene = enterPvpScene(game, { format: 'island-exchange', map: 'market' });
  sync.tradePending = true;
  let marker, sent = false;
  const post = payload => sync.api.call('arena', { method: 'POST', token: account.token, body: payload, timeoutMs: 18000 });
  try {
    progress('Saving your Bag and bank…');
    if (sync._upload) await sync._upload;
    if (!live() || sync._busy || !saveGame(game)) throw new Error('Sync your character before continuing.');
    const raw = localStorage.getItem(SAVE_KEY), baseRev = (sync.last?.rev || 0) + 1;
    const owns = () => live() && ownsCurrentSave(raw) && sync.last?.rev === baseRev;
    if (!ownsCurrentSave(raw) || !await sync.uploadNow({ baseRev: baseRev - 1 }) || !owns()) {
      throw new Error('Your save changed. Sync before continuing.');
    }
    progress('Confirming your order…');
    marker = JSON.stringify({ id, baseRev });
    localStorage.setItem(key, marker);
    sent = true;
    let reply = await post({ ...body, id, baseRev });
    if (!reply.ok && reply.status >= 400 && reply.status < 500 && reply.data?.code) {
      sent = false;
      throw new Error(reply.error);
    }
    if (!reply.ok || !reply.data?.committed) {
      progress('Confirming delivery after a lost connection…');
      reply = await post({ action: 'resolveTrade', id, baseRev });
    }
    const r = reply.data;
    if (!owns() || !reply.ok || r?.reload || r?.rev !== baseRev + 1) throw new Error('Refresh required.');
    if (r.committed) {
      if (r.tradeReceipts?.[0]?.id !== id || !r.tradeSeal || !Array.isArray(r.inventory) || !Array.isArray(r.bank)) {
        throw new Error('Missing delivery receipt.');
      }
      game.tradeSeal = r.tradeSeal;
      game.tradeReceipts = r.tradeReceipts;
      game.inventory.load(r.inventory);
      game.bank.load(r.bank);
      if (!saveGame(game)) throw new Error('Reload required.');
    } else if (r.committed !== false) throw new Error('Unconfirmed order.');
    const local = localStorage.getItem(SAVE_KEY);
    if (!ownsCurrentSave(local)) throw new Error('Your save changed.');
    sync._remember(r.rev, JSON.parse(local).savedAt);
    sync._baseline = null;
    sync._set('synced');
    sent = false;
    if (!r.committed) throw new Error('The request expired. No items moved.');
    return r;
  } catch (error) {
    // A server commit can survive an interrupted response. Never resume
    // play using the old snapshot in that case.
    if (sent) { suppressSaves(); sync.reload(); }
    throw error;
  } finally {
    if (!sent && marker) {
      try { if (localStorage.getItem(key) === marker) localStorage.removeItem(key); }
      catch { /* On login the same recovery marker is harmless. */ }
    }
    sync.tradePending = false;
    if (game.pvpScene === scene) leavePvpScene(game);
  }
}
