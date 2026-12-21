// Two confirmed offers can only spend the two precise snapshots that the
// players approved. Keep the world paused from checkpoint to reconciliation.
// No browser ever adjusts quantity deltas or accepts another player's save.
import { SAVE_KEY } from '../config.js';
import { ownsCurrentSave, saveGame, savesAreSuppressed, suppressSaves } from './save.js';
import { enterPvpScene, leavePvpScene } from './pvpScene.js';

const pendingKey = account => 'awa-trade-pending:' + account.username;
const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
const post = (sync, account, body) => sync.api.call('arena', {
  method: 'POST', token: account.token, timeoutMs: 14000, body,
});
const resolve = (sync, account, id, baseRev) => post(sync, account, { action: 'resolveTrade', id, baseRev });

// A reloaded tab may have missed the socket reply. Establish whether the
// checkpoint was spent before the normal sign-in save comparison runs.
export async function recoverTrade(sync) {
  const account = sync.account;
  if (!account?.token) return;
  try {
    const key = pendingKey(account), raw = localStorage.getItem(key);
    if (!raw) return;
    const { id, baseRev } = JSON.parse(raw);
    const reply = await resolve(sync, account, id, baseRev);
    if (reply.ok && localStorage.getItem(key) === raw) localStorage.removeItem(key);
  } catch { /* Sign-in independently checks the server's latest seal. */ }
}

function progress() {
  const el = document.createElement('dialog');
  el.id = 'exchange-progress';
  el.setAttribute('aria-labelledby', 'exchange-heading');
  el.innerHTML = '<h2 id="exchange-heading">Completing trade</h2><p role="status"></p>' +
    '<small>Your character is paused while both saves are updated.</small><button hidden>Retry sync</button>';
  el.oncancel = e => e.preventDefault();
  document.body.append(el);
  el.showModal();
  const button = el.querySelector('button');
  return {
    say(text) { el.querySelector('p').textContent = text; },
    retry() {
      button.hidden = false;
      button.focus();
      return new Promise(done => {
        const retry = () => {
          button.hidden = true;
          window.removeEventListener('online', retry);
          done();
        };
        button.onclick = retry;
        window.addEventListener('online', retry);
      });
    },
    close() { el.close(); el.remove(); },
  };
}

export const approvedTerms = t => JSON.stringify([t.id, t.rev, t.peer.id, t.peer.name, t.offer, t.theirOffer, t.dest, t.theirDest]);

// Only a confirmation from this window can prepare a trade. In particular,
// resuming an old socket cannot approve an offer or spend a different save.
export function tradeCheckpoint(island, finished) {
  const { game, sync } = island;
  let approved, current;

  function cancel(t) { island.command({ op: 'trade.cancel', id: t.id, rev: t.rev }); }
  async function settle(t) {
    if (current || t.locked) return;
    if (!t.confirmed || !t.theyConfirmed || approved !== approvedTerms(t) || !island.ready() ||
        game.pvpScene || game.photoMode || game.ui?.modal || sync.choice || sync._handingOff ||
        !sync.currentSession() || savesAreSuppressed() || document.querySelector('dialog[open]')) {
      cancel(t);
      finished('The trade stopped. Reopen it when both characters are ready.');
      return;
    }
    approved = null;
    const account = sync.account;
    const session = current = { id: t.id };
    const signal = new Promise(done => { session.signal = done; });
    const screen = progress();
    const scene = enterPvpScene(game, { format: 'island-exchange', map: 'trade' });
    sync.tradePending = true;
    let sent = false, timer, baseRev, raw, marker, feedback = '';
    const live = () => sync.currentSession(account) && !sync.choice && !savesAreSuppressed();
    const stillTrading = () => live() && island.social.trade?.data.trade?.id === t.id && island.state === 'online';
    const reload = () => { suppressSaves(); sync.reload(); };
    try {
      screen.say('Saving your Bag and bank…');
      if (sync._upload) await sync._upload;
      if (!stillTrading() || sync._busy || !saveGame(game)) throw new Error('Save unavailable.');
      raw = localStorage.getItem(SAVE_KEY);
      const before = sync.last?.rev || 0;
      if (!ownsCurrentSave(raw) || !await sync.uploadNow({ baseRev: before }) || !stillTrading() ||
          !ownsCurrentSave(raw) || sync.last?.rev !== before + 1) throw new Error('Save changed.');
      baseRev = before + 1;
      const { id, rev, peer, offer, theirOffer, dest, theirDest } = t;
      const reply = await post(sync, account, { action: 'prepareTrade', baseRev, name: island.name,
        channel: island.channel, id, rev, peer, offer, theirOffer, dest, theirDest });
      if (!reply.ok || !reply.data?.ticket || !stillTrading() || !ownsCurrentSave(raw)) {
        feedback = reply.error || 'Trade cancelled. Your save or connection changed.';
        throw new Error('Cannot authorise this trade.');
      }
      // Store no token, peer information or inventory in the recovery marker.
      marker = JSON.stringify({ id, baseRev });
      localStorage.setItem(pendingKey(account), marker);
      sent = island.command({ op: 'trade.prepare', id, rev, ticket: reply.data.ticket });
      if (!sent) throw new Error('Disconnected.');
      screen.say('Waiting for the other save and the exchange receipt…');
      timer = setTimeout(() => session.signal('The trade timed out.'), 52000);
      const reason = await signal;
      clearTimeout(timer);
      // Even a lost or negative socket reply can race a successful commit.
      // Resolve against our own cloud record before touching the Bag.
      for (;;) {
        if (!live() || !ownsCurrentSave(raw)) return reload();
        screen.say('Checking the final receipt…');
        const r = await resolve(sync, account, id, baseRev);
        if (!live() || !ownsCurrentSave(raw) || r.status === 401 || r.data?.reload) return reload();
        if (!r.ok) {
          screen.say('Waiting for a connection to verify your items. Reconnect or retry.');
          await screen.retry();
          continue;
        }
        const result = r.data;
        if (result.rev !== baseRev + 1 || sync.last?.rev !== baseRev) return reload();
        if (result.committed) {
          if (!Array.isArray(result.inventory) || !Array.isArray(result.bank) ||
              result.tradeReceipts?.[0]?.id !== id || !result.tradeSeal) return reload();
          game.tradeSeal = result.tradeSeal;
          game.tradeReceipts = result.tradeReceipts;
          game.inventory.load(result.inventory);
          game.bank.load(result.bank);
          if (!saveGame(game)) return reload();
          feedback = 'Trade complete with ' + peer.name + '. ' + (theirOffer.length ?
            'Delivery to your ' + (dest === 'bag' ? 'Bag.' : 'bank.') : 'Gift sent.');
        } else {
          if (result.committed !== false) return reload();
          feedback = (reason || 'Trade cancelled.') + ' No items moved.';
        }
        const local = localStorage.getItem(SAVE_KEY);
        if (!ownsCurrentSave(local)) return reload();
        sync._remember(result.rev, JSON.parse(local).savedAt);
        sync._baseline = null;
        sync._set('synced');
        break;
      }
    } catch {
      if (sent) return reload();
      cancel(t);
      feedback ||= 'No items moved. Sync your character before trading again.';
    } finally {
      clearTimeout(timer);
      if (!savesAreSuppressed() && marker) {
        try {
          const key = pendingKey(account);
          if (localStorage.getItem(key) === marker) localStorage.removeItem(key);
        } catch { /* recovery is idempotent */ }
      }
      current = null;
      sync.tradePending = false;
      screen.close();
      if (game.pvpScene === scene) leavePvpScene(game);
      if (feedback && live()) finished(feedback);
    }
  }
  return {
    sent(msg) {
      const t = island.social.trade?.data.trade;
      if (t?.kind !== 'character' || msg.id !== t.id || msg.rev !== t.rev) return;
      if (msg.op === 'trade.confirm') approved = approvedTerms(t);
      if (msg.op === 'trade.offer' || msg.op === 'trade.cancel') approved = null;
    },
    receive(packet) {
      if (packet.type === 'exchange' && current?.id === packet.id) current.signal(packet.message);
      if (packet.type === 'reset') {
        approved = null;
        // Give an already submitted pair a moment to finish if reception drops.
        const job = current;
        if (job) wait(2500).then(() => job.signal('The connection was interrupted.'));
      }
      if (packet.type === 'trade') {
        const t = packet.data.trade;
        if (current && t?.id !== current.id) current.signal('');
        if (t?.kind === 'character' && t.status === 'settling') void settle(t);
      }
    },
  };
}
