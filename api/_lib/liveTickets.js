// Only the signed-in player's public identity and match selection cross
// the boundary to the live server. The ticket itself is a one-use secret.
import { randomBytes } from 'node:crypto';
import { VALID_CLASSES } from '../../src/arena/rules.js';
import { limit } from './accounts.js';
import { HttpError } from './http.js';

const TTL_SECONDS = 45;
const key = ticket => 'awa:arena:live:' + ticket;
const modes = new Set(['quick', 'create', 'join', 'resume']);
// Match formats a v3 live server understands. Older clients send none.
const formats = new Set(['1v1', '2v2', 'ffa4']);

export async function liveTicket(deps, user, { cls, mode, code, format = '1v1', ranked = false }) {
  // Use the existing room budgets with independent counters so connecting
  // never affects polling or invitations in a turn-based match.
  const player = 'live:' + user;
  await limit(deps, 'arenaRoom', player);
  if (!VALID_CLASSES.has(cls)) throw new HttpError(400, 'Choose a playable class.', 'bad_class');
  if (!modes.has(mode)) throw new HttpError(400, 'Choose a live match mode.', 'bad_mode');
  if (!formats.has(format)) throw new HttpError(400, 'Choose 1v1, 2v2 or free-for-all.', 'bad_format');
  if (mode === 'join' || mode === 'resume') {
    if (typeof code !== 'string' || !/^[A-HJ-NP-Z2-9]{8}$/.test(code)) {
      throw new HttpError(400, 'Enter the eight characters of the invitation.', 'bad_code');
    }
  } else {
    code = null;
  }
  if (mode === 'create') await limit(deps, 'arenaRoomCreate', player);
  const ticket = randomBytes(32).toString('hex');
  // Ranked is only a wish: the live server decides whether a match is rated
  // (a ranked Quick queue, or a private room where every player chose it).
  await deps.store.setEx(key(ticket), JSON.stringify({ user, cls, mode, code, format, ranked: ranked === true }), TTL_SECONDS);
  return { ticket };
}

export async function liveRedeem(deps, ticket) {
  if (typeof ticket !== 'string' || !/^[a-f0-9]{64}$/.test(ticket)) {
    throw new HttpError(400, 'Invalid live match ticket.', 'bad_ticket');
  }
  // Atomic GETDEL allows at most one socket to authenticate per ticket.
  const raw = await deps.store.take(key(ticket));
  if (!raw) throw new HttpError(410, 'This ticket is no longer available. Reconnect to get a new one.', 'ticket_expired');
  return JSON.parse(raw);
}
