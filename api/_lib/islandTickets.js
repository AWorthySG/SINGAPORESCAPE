import { createHmac, randomBytes } from 'node:crypto';
import { VALID_CLASSES } from '../../src/arena/rules.js';
import { validChannel, validNickname } from '../../src/arena/islandProtocol.js';
import { limit } from './accounts.js';
import { HttpError } from './http.js';

const key = pass => 'awa:island:pass:' + pass;

export async function islandTicket(deps, user, { channel, name, cls, coop }) {
  await limit(deps, 'islandJoin', user.username);
  if (!validChannel(channel) || !validNickname(name) || !VALID_CLASSES.has(cls)) {
    throw new HttpError(400, 'Check your island, nickname and class.', 'bad_island');
  }
  // The relay only needs a deduplication key, never the account username.
  // A different channel yields an unrelated id. Movement never enters this store.
  const id = createHmac('sha256', deps.secret).update('island:v1:' + channel + ':' + user.username)
    .digest('hex').slice(0, 24);
  const ticket = randomBytes(32).toString('hex');
  const expires = Math.min(user.expiresAt, deps.now() + 30 * 60_000);
  // One private ledger key for this account across all islands. It never
  // appears in roster, trade, presence or battle messages.
  const account = coop === true ? createHmac('sha256', deps.secret)
    .update('hall:v1:' + user.username).digest('hex') : undefined;
  await deps.store.setEx(key(ticket), JSON.stringify({ id, account, name, channel, cls, expires }), 35);
  return { ticket };
}

export async function islandRedeem(deps, ticket) {
  if (typeof ticket !== 'string' || !/^[a-f0-9]{64}$/.test(ticket)) {
    throw new HttpError(400, 'Invalid island pass.', 'bad_ticket');
  }
  const raw = await deps.store.take(key(ticket));
  const pass = raw && JSON.parse(raw);
  if (!pass || pass.expires <= deps.now()) throw new HttpError(410, 'Island pass expired.', 'ticket_expired');
  return pass;
}
