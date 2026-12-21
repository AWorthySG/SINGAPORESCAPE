import { createHmac } from 'node:crypto';
import { HttpError } from './http.js';
import { USERNAME_RE } from './accounts.js';
import { keys } from './store.js';
import { change, readCharacter } from './characterTrades.js';
import { settleExchange } from '../../src/game/characterExchange.js';
import { PROJECTS } from '../../src/data/townProjects.js';

// Two-letter records cannot be registered as accounts. The public ledger
// contains aggregate totals only. No player names or inventory leave the API.
const user = 'pc';
const conflict = () => new HttpError(409, 'The project changed. Refresh before giving again.', 'project_changed');
async function board(store) {
  const [rev, raw] = await store.mget([keys.rev(user), keys.data(user)]);
  return { rev: Number(rev || 0), totals: raw ? JSON.parse(raw) : {} };
}
export async function projects(deps, account, body) {
  const { store } = deps;
  if (USERNAME_RE.test(user) || !USERNAME_RE.test(account.username)) throw conflict();
  let state = await board(store);
  if (body.op === 'list') return state;
  const { project, item, qty, source, baseRev, id } = body;
  const p = PROJECTS.find(row => row.id === project);
  if (body.op !== 'give' || !p || typeof item !== 'string' || !Object.hasOwn(p.costs, item) ||
    !['bank','bag'].includes(source) || !Number.isSafeInteger(qty) || qty < 1 ||
    !Number.isSafeInteger(baseRev) || baseRev <= 0 || typeof id !== 'string' ||
    !/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/.test(id)) {
    throw new HttpError(400, 'Select a project, source and amount.', 'project_request');
  }
  if (!state.rev) {
    await store.saveCas(user, 0, '{"rev":1}', '{}');
    state = await board(store);
  }
  const { rev, totals } = state;
  const row = totals[project] ||= {};
  const total = (row[item] || 0) + qty;
  if (total > p.costs[item]) throw conflict();
  const { username, ver } = account;
  const pass = { username, ver, baseRev };
  const current = await readCharacter(deps, pass);
  const sent = [{ source, id: item, qty }];
  let next;
  try {
    [next] = settleExchange(current.save, sent, { inventory: [], bank: [] }, []);
  } catch {
    throw new HttpError(409, 'Your stock changed. Choose a smaller quantity.', 'project_stock');
  }
  row[item] = total;
  const at = deps.now();
  const owner = change(pass, current.meta, next, { id, at, name: 'Town council', sent, received: [], dest: 'bank' });
  const ledger = { user, baseRev: rev, data: JSON.stringify(totals), meta: JSON.stringify({ rev: rev + 1 }) };
  const key = 'awa:exchange:done:' + createHmac('sha256', deps.secret).update('project:' + username + ':' + id).digest('hex');
  if (!await store.exchangeCas(owner, ledger, key, JSON.stringify({ at }))) throw conflict();
  const { inventory, bank, tradeSeal, tradeReceipts } = JSON.parse(owner.data);
  return { committed: true, rev: baseRev + 1, inventory, bank, tradeSeal, tradeReceipts, totals };
}
