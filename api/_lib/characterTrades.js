// Character offers are approved by both signed-in players and the live room.
// Only the account store can move items. The room sees no usernames or saves.
import { createHmac, randomBytes } from 'node:crypto';
import { VALID_CLASSES } from '../../src/arena/rules.js';
import { validChannel, validNickname } from '../../src/arena/islandProtocol.js';
import { normaliseOffer, settleExchange } from '../../src/game/characterExchange.js';
import { cleanSummary, MAX_SAVE_BYTES } from './accounts.js';
import { HttpError } from './http.js';
import { keys } from './store.js';

const TTL = 40;
const ticketKey = ticket => 'awa:exchange:pass:' + ticket;
const digest = (deps, text) => createHmac('sha256', deps.secret).update(text).digest('hex');
const validTrade = (id, rev) => typeof id === 'string' &&
  /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(id) &&
  Number.isSafeInteger(rev) && rev >= 0;
const validPeer = p => typeof p?.id === 'string' && /^[a-f0-9]{24}$/.test(p.id) && validNickname(p.name);
const validDestination = d => d === 'bag' || d === 'bank';
const pair = v => Array.isArray(v) && v.length === 2;
const record = raw => {
  try { return raw && JSON.parse(raw); } catch { return null; }
};
const invalid = () => new HttpError(400, 'Review the trade and both destinations again.', 'invalid_trade');
const stale = () => new HttpError(409, 'A character save changed. Sync both games and trade again.', 'trade_changed');
const expired = () => new HttpError(410, 'Trade confirmation expired. Start a new trade.', 'trade_expired');
const unavailable = () => new HttpError(503, 'Could not verify this trade. Check your cloud save.', 'trade_unavailable');

function offersFor(offers) {
  if (!pair(offers)) throw invalid();
  let rows;
  try { rows = offers.map(o => normaliseOffer(o)); }
  catch { throw invalid(); }
  if (!rows[0].length && !rows[1].length) throw invalid();
  return rows;
}

// Encode the exact terms from each player's perspective. Normalising both at
// approval and settlement makes key order irrelevant without losing quality,
// quantity, source, offer revision or who receives each side.
function terms(id, rev, me, peer, offer, theirOffer, dest, theirDest) {
  return JSON.stringify([id, rev, me.id, me.name, me.channel, peer.id, peer.name, offer, theirOffer, dest, theirDest]);
}

export async function prepareTrade(deps, user, body) {
  const { id, rev, name, channel, peer, baseRev, dest, theirDest } = body;
  if (!validTrade(id, rev) || !validNickname(name) || !validChannel(channel) || !validPeer(peer) ||
      !Number.isSafeInteger(baseRev) || baseRev < 1 || baseRev >= Number.MAX_SAFE_INTEGER ||
      !validDestination(dest) || !validDestination(theirDest)) throw invalid();
  const [offer, theirOffer] = offersFor([body.offer, body.theirOffer]);
  const username = user.username;
  const me = { name, channel, id: digest(deps, 'island:v1:' + channel + ':' + username).slice(0, 24) };
  if (peer.id === me.id || peer.name.toLowerCase() === name.toLowerCase()) throw invalid();
  const expires = Math.min(user.expiresAt, deps.now() + TTL * 1000);
  if (!Number.isFinite(expires) || expires <= deps.now()) throw expired();
  const pass = {
    username, ver: user.ver, expires, baseRev, account: digest(deps, 'hall:v1:' + username),
    terms: terms(id, rev, me, peer, offer, theirOffer, dest, theirDest),
  };
  const ticket = randomBytes(32).toString('hex');
  if (!await deps.store.setEx(ticketKey(ticket), JSON.stringify(pass), TTL)) throw unavailable();
  return { ticket };
}

export async function readCharacter(deps, pass) {
  const u = pass.username;
  // Each mget contains at most one full save for the private D1 worker.
  const [auth, rev, metaRaw, data] = await deps.store.mget([keys.user(u), keys.rev(u), keys.meta(u), keys.data(u)]);
  const account = record(auth), meta = record(metaRaw), save = record(data);
  if (!account || account.username !== u || account.ver !== pass.ver) throw expired();
  if (Number(rev) !== pass.baseRev || meta?.rev !== pass.baseRev || meta.deleted || meta.away ||
      save?.version !== 1 || !save.player || !save.skills || !VALID_CLASSES.has(save.jobClass) ||
      !Array.isArray(save.inventory) || !Array.isArray(save.bank) || save.tradeSeal !== meta.tradeSeal ||
      !Number.isSafeInteger(save.savedAt) || save.savedAt < 0 || save.savedAt >= 1e15) throw stale();
  return { save, meta };
}

export function change(pass, meta, save, receipt) {
  const tradeSeal = randomBytes(16).toString('hex');
  const savedAt = Math.max(receipt.at, save.savedAt + 1);
  const previous = Array.isArray(save.tradeReceipts) ? save.tradeReceipts.slice(0, 2) : [];
  const data = JSON.stringify({ ...save, savedAt, tradeSeal, tradeReceipts: [receipt, ...previous] });
  const size = Buffer.byteLength(data);
  const summary = cleanSummary({ ...meta.summary, savedAt });
  const next = JSON.stringify({ ...meta, savedAt: receipt.at, rev: pass.baseRev + 1, summary, size, tradeSeal });
  if (size > MAX_SAVE_BYTES || Buffer.byteLength(next) > 16 * 1024) {
    throw new HttpError(413, 'There is not enough cloud save space for this trade.', 'trade_too_large');
  }
  return { user: pass.username, ver: pass.ver, baseRev: pass.baseRev, meta: next, data };
}

export async function settleTrade(deps, body) {
  const { id, rev, players, tickets, destinations } = body;
  if (!validTrade(id, rev) || !pair(players) || !players.every(p => validPeer(p) && validChannel(p.channel) &&
      typeof p.account === 'string' && /^[0-9a-f]{64}$/.test(p.account)) ||
      players[0].channel !== players[1].channel || players[0].id === players[1].id ||
      players[0].account === players[1].account || !pair(destinations) || !destinations.every(validDestination) ||
      !pair(tickets) || !tickets.every(t => typeof t === 'string' && /^[0-9a-f]{64}$/.test(t)) ||
      tickets[0] === tickets[1]) throw invalid();
  const offers = offersFor(body.offers);
  const agreements = players.map((me, i) => terms(id, rev, me, players[1 - i], offers[i], offers[1 - i],
    destinations[i], destinations[1 - i]));

  // One receipt per room trade, atomically committed with both saves. A lost
  // HTTP response can be retried with the identical request without replaying it.
  const doneKey = 'awa:exchange:done:' + digest(deps, 'exchange:v1:' + id);
  const proof = digest(deps, JSON.stringify([agreements, players.map(p => p.account), tickets]));
  const committed = async () => record(await deps.store.get(doneKey))?.proof === proof;
  const passes = [];
  for (let i = 0; i < 2; i++) {
    const pass = record(await deps.store.take(ticketKey(tickets[i])));
    if (!pass) {
      if (await committed()) return { ok: true };
      throw expired();
    }
    if (pass.expires <= deps.now()) throw expired();
    if (pass.terms !== agreements[i] || pass.account !== players[i].account) throw invalid();
    passes.push(pass);
  }
  if (passes[0].username === passes[1].username) throw invalid();
  const current = await Promise.all(passes.map(p => readCharacter(deps, p)));
  let exchanged;
  try {
    exchanged = settleExchange(current[0].save, offers[0], current[1].save, offers[1], ...destinations);
  } catch {
    throw new HttpError(409, 'An item is unavailable or a stack is full. Check both offers.', 'trade_inventory');
  }
  const at = deps.now();
  const [a, b] = passes.map((pass, i) => change(pass, current[i].meta, exchanged[i], {
    id, at, name: players[1 - i].name, sent: offers[i], received: offers[1 - i], dest: destinations[i],
  }));
  if (passes.some(p => p.expires <= deps.now())) throw expired();
  const written = await deps.store.exchangeCas(a, b, doneKey, JSON.stringify({ proof, at }));
  if (!written && !await committed()) throw stale();
  return { ok: true };
}
