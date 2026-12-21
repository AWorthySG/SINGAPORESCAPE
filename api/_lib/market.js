// Pasar and JobLobang share one escrow book. "pm" is too short to be
// registered as an account. Using the account store's existing pair CAS
// lets us move stock between this book and one checkpoint in a single
// transaction. Offline makers collect against their own *next* checkpoint.
import { createHmac, randomUUID } from 'node:crypto';
import { keys } from './store.js';
import { USERNAME_RE } from './accounts.js';
import { HttpError } from './http.js';
import { change, readCharacter } from './characterTrades.js';
import { resolveTrade } from './resolveTrade.js';
import { normaliseOffer, settleExchange } from '../../src/game/characterExchange.js';
import { skillLevelForXp } from '../../src/data/xp.js';
import {
  LOT_LIMIT, JOB_LIMIT, PRICE_LIMIT, POST_LIMIT, PASAR_DISTRICTS, marketItem,
  coins, goods, debitRows, deposit, jobRecipes, jobDuration,
} from '../../src/game/pasar.js';

const BOOK = 'pm';
const DAY = 86400000;
const whole = (n, max) => Number.isSafeInteger(n) && n > 0 && n <= max;
const bad = message => { throw new HttpError(400, message, 'bad_order'); };
const changed = () => { throw new HttpError(409, 'The order changed. Refresh the board and try again.', 'order_changed'); };
const busy = () => { throw new HttpError(503, 'The market is busy. Please try again.', 'market_busy'); };

async function readBook(store) {
  const [rev, raw] = await store.mget([keys.rev(BOOK), keys.data(BOOK)]);
  if (rev == null && raw == null) return { rev: 0, orders: [], sales: [] };
  const book = raw && JSON.parse(raw);
  if (!book || !Array.isArray(book.orders) || !Array.isArray(book.sales) || book.rev !== Number(rev)) busy();
  return book;
}

// Identities are private even in the district filter. Hide other players'
// expired lots and outstanding collections from the public board.
function view(book, user, now) {
  const orders = [];
  for (const { owner, worker, ...order } of book.orders) {
    const mine = owner === user, making = worker === user && order.lockUntil > now;
    if (!mine && !(order.left && order.expires > now)) continue;
    if (!mine) delete order.due;
    orders.push({ ...order, mine, making });
  }
  return { orders, now, sales: book.sales.filter(s => s[0] >= now - 7 * DAY) };
}

function posting(book, user, now, args) {
  if (book.orders.length >= 1200) bad('All stalls are full. Existing orders can still be fulfilled or collected.');
  if (book.orders.filter(o => o.owner === user).length >= POST_LIMIT) bad('Collect or close a listing before posting another.');
  const { kind, item, q, qty, price, region } = args;
  if (!['sell', 'buy', 'job'].includes(kind) || !marketItem(item) || !PASAR_DISTRICTS.includes(region) ||
      !whole(qty, kind === 'job' ? JOB_LIMIT : LOT_LIMIT) || !whole(price, PRICE_LIMIT)) bad('Review the listing, quantity and price.');
  const order = {
    key: randomUUID(), rev: 1, owner: user, kind, item, qty, price, region, left: qty, due: 0,
    expires: now + (kind === 'job' ? DAY : 7 * DAY),
  };
  if (q != null) {
    try { normaliseOffer([{ id: item, source: 'bank', qty, q }]); }
    catch { bad('Invalid equipment quality.'); }
    order.q = q;
  }
  if (kind === 'job') {
    const recipe = jobRecipes().get(item);
    if (q || !recipe) bad('Choose a workshop recipe.');
    order.recipe = recipe;
  }
  book.orders.unshift(order);
  return { pay: deposit(order), name: kind === 'job' ? 'Job posted' : 'Pasar listing' };
}

function qualify(save, o) {
  const { skill, level } = o.recipe;
  const xp = save.skills[skill];
  if (!Number.isFinite(xp) || xp < 0 || skillLevelForXp(null, skill, xp) < level)
    bad('This commission needs a higher skill level.');
}

function apply(book, user, save, now, args) {
  if (args.op === 'post') return posting(book, user, now, args);
  const o = book.orders.find(x => x.key === args.key);
  if (!o || args.rev !== o.rev) changed();
  o.rev++;
  const working = o.lockUntil > now;
  if (o.owner === user) {
    if (!['collect', 'close'].includes(args.op) || working) changed();
    const get = [];
    if (o.due) get.push(o.kind === 'sell' ? coins(o.price * o.due) : goods(o, o.due));
    o.due = 0;
    if (args.op === 'close' && o.left) {
      get.push(...deposit({ ...o, qty: o.left }));
      o.left = 0;
    }
    if (!get.length) changed();
    if (!o.left) book.orders.splice(book.orders.indexOf(o), 1);
    return { get, name: args.op === 'close' ? 'Pasar return' : 'Pasar pickup' };
  }
  if (!o.left || now >= o.expires) changed();
  if (o.kind === 'job') {
    qualify(save, o);
    if (args.op === 'start') {
      if (working || book.orders.some(j => j.worker === user && j.lockUntil > now)) bad('Finish your current job or select an open commission.');
      o.readyAt = now + jobDuration(o.qty);
      if (o.readyAt + 15000 > o.expires) bad('Too little time remains to complete this job.');
      // The worker can leave the screen. The original inputs and wages
      // remain in escrow until delivery or a released reservation.
      o.lockUntil = Math.min(o.expires, o.readyAt + 10 * 60000);
      o.worker = user;
      return { name: 'Workshop start' };
    }
    if (!working || o.worker !== user) changed();
    if (args.op === 'release') {
      delete o.worker;
      delete o.readyAt;
      delete o.lockUntil;
      return { name: 'Job released' };
    }
    if (args.op !== 'finish' || now < o.readyAt) bad('The order is still being prepared.');
    o.due = o.qty;
    o.left = 0;
    delete o.worker;
    delete o.readyAt;
    delete o.lockUntil;
    return { get: [coins(o.price)], name: 'Workshop pay' };
  }
  const qty = args.qty;
  if (args.op !== 'fill' || !whole(qty, o.left)) bad('Choose a quantity within the remaining order.');
  const money = [coins(o.price * qty)], stock = [goods(o, qty)];
  o.due += qty;
  o.left -= qty;
  book.sales.unshift([now, o.item, o.q || '', qty, o.price]);
  return o.kind === 'sell' ? { pay: money, get: stock, name: 'Pasar purchase' } :
    { pay: stock, get: money, name: 'Pasar sale' };
}

// Never use the caller's prices, item counts or ingredients to settle an
// existing order. The reviewed payment can only disallow a changed debit.
function transfer(save, required, get, payment) {
  try {
    const sent = required.length ? debitRows(save, required) : [];
    if (JSON.stringify(sent) !== JSON.stringify(normaliseOffer(payment))) changed();
    const received = get.map(row => ({ ...row, source: 'bank' }));
    const next = sent.length || received.length ?
      settleExchange(save, sent, { inventory: [], bank: get }, received)[0] : save;
    return { next, sent, received };
  } catch (err) {
    if (err instanceof HttpError) throw err;
    bad('Check your available quantities, equipment quality and bank balance.');
  }
}

export async function market(deps, account, args) {
  const { username, ver } = account;
  if (!USERNAME_RE.test(username) || USERNAME_RE.test(BOOK)) busy();
  const { store } = deps;
  if (args.op === 'browse') return view(await readBook(store), username, deps.now());
  const { id, baseRev } = args;
  if (typeof id !== 'string' || !/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/.test(id) ||
      !whole(baseRev, Number.MAX_SAFE_INTEGER - 1) || !Array.isArray(args.payment)) bad('Invalid order reference.');
  const pass = { username, ver, baseRev };
  const receiptKey = 'awa:exchange:done:' + createHmac('sha256', deps.secret)
    .update('pasar:v1:' + username + ':' + id).digest('hex');
  const duplicate = async () => {
    const receipt = await store.get(receiptKey);
    if (!receipt) return null;
    if (JSON.parse(receipt).baseRev !== baseRev) changed();
    return resolveTrade(deps, account, { id, baseRev });
  };
  const [already, initial] = await Promise.all([duplicate(), readBook(store)]);
  if (already) return already;
  const { save, meta } = await readCharacter(deps, pass);
  // Initialise the reserved book once, before accepting a player's stock.
  if (!initial.rev) {
    await store.saveCas(BOOK, 0, '{"rev":1}', JSON.stringify({ rev: 1, orders: [], sales: [] }));
  }
  for (let attempt = 0; attempt < 3; attempt++) {
    const book = !attempt && initial.rev ? initial : await readBook(store);
    if (!book.rev) busy();
    const now = deps.now();
    const { pay = [], get = [], name } = apply(book, username, save, now, args);
    const { next, sent, received } = transfer(save, pay, get, args.payment);
    const write = change(pass, meta, next, { id, at: now, name, sent, received, dest: 'bank' });
    // Completed or expired listings keep their escrow until collection.
    // Price samples alone may be pruned to bound the storage row.
    book.sales = book.sales.slice(0, 3000).filter(s => s[0] >= now - 7 * DAY);
    const rev = ++book.rev;
    const ledger = { user: BOOK, baseRev: rev - 1, meta: JSON.stringify({ rev }), data: JSON.stringify(book) };
    if (Buffer.byteLength(ledger.data) > 1400 * 1024) {
      book.sales.length = 0;
      ledger.data = JSON.stringify(book);
    }
    const ok = await store.exchangeCas(write, ledger, receiptKey, JSON.stringify({ baseRev, at: now }));
    if (ok) {
      const { inventory, bank, tradeSeal, tradeReceipts } = JSON.parse(write.data);
      return { committed: true, rev: baseRev + 1, inventory, bank, tradeSeal, tradeReceipts };
    }
    const replay = await duplicate();
    if (replay) return replay;
    if (Number(await store.get(keys.rev(username))) !== baseRev) changed();
  }
  changed();
}
