import { ITEMS } from '../data/items.js';
import { SKILL_BY_ID } from '../data/skills.js';
import { QUALITY, QUALITY_ORDER, qualityName } from '../game/loot.js';
import { exchangeStock } from '../game/characterExchange.js';
import { marketCheckpoint } from '../game/marketCheckpoint.js';
import { coins, goods, deposit, debitRows, jobRecipes, jobDuration, priceDays, marketItem,
  PASAR_DISTRICTS, DISTRICT_SPECIALTIES, featuredBoard, LOT_LIMIT, JOB_LIMIT, PRICE_LIMIT, POST_LIMIT } from '../game/pasar.js';
import { itemIconSVG } from '../render/icons.js';

const fmt = n => n.toLocaleString('en-SG');
const coinText = n => fmt(n) + (n === 1 ? ' coin' : ' coins');
const span = ms => {
  const s = Math.ceil(ms / 1000);
  if (s <= 0) return 'Expired';
  return s >= 86400 ? Math.floor(s / 86400) + 'd ' + Math.floor(s / 3600 % 24) + 'h' :
    s >= 3600 ? Math.floor(s / 3600) + 'h ' + Math.floor(s / 60 % 60) + 'm' :
    s >= 60 ? Math.floor(s / 60) + 'm ' + s % 60 + 's' : s + 's';
};
const line = (id, q) => id + '/' + (q || '');
const title = o => qualityName(o.item, o.q);
const number = input => /^\d+$/.test(input.value) ? Number(input.value) : 0;
const kinds = { sell: 'For sale', buy: 'Wanted', job: 'Jobs', own: 'My stall', watch: '★ Saved' };
const postTitle = { sell: 'Sell items', buy: 'Place buy order', job: 'Hire a maker' };
const skill = o => SKILL_BY_ID[o.recipe.skill].name + ' Lv ' + o.recipe.level;
function el(parent, tag, text = '', cls = '') {
  const node = document.createElement(tag);
  if (cls) node.className = 'pasar-' + cls;
  if (text) node.textContent = text;
  parent.append(node);
  return node;
}
function btn(parent, name, onClick, cls) {
  const b = el(parent, 'button', name, cls);
  b.type = 'button';
  b.onclick = onClick;
  return b;
}
function field(parent, label, value, type = 'text') {
  const group = el(parent, 'label', label);
  const input = el(group, 'input');
  input.type = type;
  input.value = value;
  if (type === 'text') { input.inputMode = 'numeric'; input.maxLength = 10; }
  return input;
}
function select(parent, label, items, value) {
  const select = el(el(parent, 'label', label), 'select');
  for (const [id, name] of items) select.add(new Option(name, id));
  select.value = value;
  return select;
}
function item(parent, o, detail = '') {
  const box = el(parent, 'div', '', 'item');
  const icon = el(box, 'span', '', 'icon');
  icon.innerHTML = itemIconSVG(o.item, 44);
  if (o.q) icon.style.borderColor = QUALITY[o.q].color;
  const text = el(box, 'span');
  el(text, 'b', title(o));
  if (detail) el(text, 'small', detail);
}
function graph(parent, o, board) {
  const days = priceDays(board.sales, o.item, o.q, board.now);
  const max = Math.max(...days.map(d => d.avg || 0));
  const summary = el(parent, 'details', '', 'history');
  el(summary, 'summary', max ? '7-day price chart · coins per item' : 'No recorded sales in 7 days');
  if (!max) return;
  const chart = el(summary, 'div', '', 'chart');
  const short = new Intl.NumberFormat('en-SG', { notation: 'compact', maximumFractionDigits: 1 });
  for (const { at, qty, avg } of days) {
    const col = el(chart, 'div');
    const day = new Date(at).toLocaleDateString('en-SG', { timeZone: 'UTC', weekday: 'short' });
    col.title = qty ? day + ' · ' + fmt(qty) + ' sold · average ' + coinText(Math.round(avg)) : day + ' · no sales';
    col.setAttribute('aria-label', col.title);
    el(col, 'b', qty ? short.format(avg) : '–');
    el(col, 'i').style.height = (qty ? Math.max(3, avg / max * 50) : 1) + 'px';
    el(col, 'span', day);
  }
  el(summary, 'small', 'Daily average weighted by quantity · Singapore time · latest 3,000 trades.');
}

export function openMarket(ui, sync, page = 'market') {
  if (ui.modal?.locked || ui.game.pvpScene) return;
  const game = ui.game, account = sync.account;
  if (!account || !sync.currentSession()) { game.msg('Sign in to use Pasar.', 'system'); return; }
  const savedKey = 'awa-pasar-stars:' + account.username;
  let saved = new Map();
  try {
    const rows = JSON.parse(localStorage.getItem(savedKey) || '[]');
    for (const [k, price] of rows) if (typeof k === 'string' && Number.isSafeInteger(price) && price >= 0) saved.set(k, price);
  } catch { /* This device can still use the order book. */ }
  function remember() {
    try { localStorage.setItem(savedKey, JSON.stringify([...saved])); } catch { /* session only */ }
  }
  let body, root, content, toast, tabs, board, receivedAt, message = '', timer, loading, busy;
  let tab = page === 'jobs' ? 'job' : 'sell', filter = '', grade = '*', area = '', search = '';
  const owns = () => ui.modal?.render === mount && sync.currentSession(account);
  const now = () => board.now + performance.now() - receivedAt;
  function watch(o) {
    const key = line(o.item, o.q);
    if (saved.has(key)) saved.delete(key);
    else saved.set(key, 0);
    remember();
  }
  function mount(container) {
    body = container;
    body.replaceChildren();
    root = el(body, 'section', '', 'market');
    toast = el(root, 'div', '', 'status');
    toast.setAttribute('role', 'status');
    tabs = el(root, 'nav', '', 'tabs');
    tabs.setAttribute('aria-label', 'Pasar sections');
    content = el(root, 'div', '', 'content');
    if (board) home();
    else void refresh();
  }
  function clear() {
    clearInterval(timer);
    content.replaceChildren();
    body.scrollTop = 0;
    notice('');
  }
  function notice(text) {
    toast.textContent = text;
    toast.hidden = !text;
  }
  async function refresh() {
    if (busy || loading || !owns()) return;
    loading = true;
    clear();
    tabs.replaceChildren();
    notice('Collecting listings from the six districts…');
    const r = await sync.api.call('arena', { method: 'POST', token: account.token, body: { action: 'market', op: 'browse' } });
    loading = false;
    if (!owns()) return;
    if (!r.ok || !Array.isArray(r.data?.orders)) {
      notice((message ? message + ' ' : '') + (r.error || 'Could not reach the market.'));
      btn(content, 'Refresh board', refresh);
      return;
    }
    board = r.data;
    receivedAt = performance.now();
    home();
  }
  async function confirm(args, summary) {
    if (busy || !owns()) return;
    busy = true;
    const modal = ui.modal;
    modal.locked = true;
    ui.el.modalClose.classList.add('hidden');
    const wait = document.createElement('dialog');
    wait.className = 'pasar-busy';
    wait.setAttribute('aria-label', 'Completing order');
    wait.oncancel = e => e.preventDefault();
    const status = el(wait, 'p', 'Checking your order…');
    status.setAttribute('role', 'status');
    document.body.append(wait);
    try {
      wait.showModal();
      await marketCheckpoint(game, sync, { action: 'market', ...args }, text => { status.textContent = text; });
      message = summary;
      game.msg(summary, 'system');
      if (['start', 'post', 'finish', 'release'].includes(args.op)) tab = 'own';
    } catch (error) {
      message = error.message || 'Order interrupted. Check your receipts.';
    } finally {
      wait.remove();
      busy = false;
      modal.locked = false;
      if (owns()) {
        ui.el.modalClose.classList.remove('hidden');
        await refresh();
      }
    }
  }
  function heading(text) {
    const head = el(content, 'div', '', 'line');
    el(head, 'h3', text);
    btn(head, 'Back to board', home);
  }
  function review(parent, args, pay, get, label, summary) {
    const review = el(parent, 'div', '', 'review');
    let payment;
    try { payment = pay.length ? debitRows(game, pay) : []; }
    catch (error) {
      el(review, 'strong', error.message, 'warning');
      return;
    }
    for (const row of payment) el(review, 'span', 'From ' + (row.source === 'bank' ? 'bank' : 'Bag') +
      ' · ' + fmt(row.qty) + ' × ' + qualityName(row.id, row.q));
    for (const row of get) el(review, 'b', 'Into bank · ' + fmt(row.qty) + ' × ' + qualityName(row.id, row.q));
    if ([...payment, ...get].some(row => ITEMS[row.id].equip)) {
      el(review, 'small', 'Quality travels with equipment. Refinements, glyphs, enchantments and mastery stay with the character.');
    }
    btn(review, label, () => confirm({ ...args, payment }, summary), 'main');
  }
  function openOrder(o) {
    clear();
    const own = o.mine, job = o.kind === 'job', selling = o.kind === 'sell';
    heading(own ? 'My stall' : job ? 'Commission' : selling ? 'Buy from stall' : 'Supply order');
    const card = el(content, 'article', '', 'card');
    item(card, o, o.region + ' · ' + fmt(o.left) + ' remaining of ' + fmt(o.qty));
    el(card, 'b', coinText(o.price) + (job ? ' for the job' : ' each'));
    const args = { key: o.key, rev: o.rev };
    const details = el(card, 'div', '', 'stack');
    if (job) {
      el(details, 'b', skill(o) + ' · ' + span(jobDuration(o.qty)) + ' production');
      el(details, 'span', 'Customer supplies ' + o.recipe.inputs.map(i => fmt(i.qty * o.qty) + ' × ' + ITEMS[i.id].name).join(', ') + '.');
    } else {
      graph(details, o, board);
      bookmark(details, o);
    }
    if (own) {
      const pending = o.due ? [selling ? coins(o.due * o.price) : goods(o, o.due)] : [];
      if (o.lockUntil > now()) {
        el(details, 'p', 'A maker is at work. The reservation ends in ' + span(o.lockUntil - now()) + '.');
        return;
      }
      if (pending.length) review(card, { ...args, op: 'collect' }, [], pending, 'Collect proceeds', 'Collected your order in the bank.');
      if (o.left) {
        el(card, 'small', o.expires <= now() ? 'Expired. Reclaim all remaining stock and coins.' :
          'Closing this order returns the remaining deposit and any uncollected proceeds.');
        review(card, { ...args, op: 'close' }, [], [...pending, ...deposit({ ...o, qty: o.left })],
          'Close and collect all', 'Closed order. All remaining stock and proceeds went to your bank.');
      }
    } else if (job) {
      if (o.making) {
        const label = el(details, 'strong');
        const deliver = btn(card, 'Deliver and collect ' + coinText(o.price), () =>
          confirm({ ...args, op: 'finish', payment: [] }, 'Commission delivered. Your wages went to the bank.'), 'main');
        const tick = () => {
          if (!owns()) { clearInterval(timer); return; }
          deliver.disabled = now() < o.readyAt || now() >= o.lockUntil;
          label.textContent = now() >= o.lockUntil ? 'Reservation expired. Refresh the board.' :
            now() < o.readyAt ? 'Workshop · ' + span(o.readyAt - now()) + ' until ready' : 'Deliver within ' + span(o.lockUntil - now());
        };
        tick();
        timer = setInterval(tick, 500);
        btn(card, 'Release job without pay', () => confirm({ ...args, op: 'release', payment: [] }, 'Job released. Materials returned to the listing.'));
      } else if (o.lockUntil > now()) el(details, 'p', 'Another maker has reserved this order.');
      else if (game.skills.level(o.recipe.skill) < o.recipe.level) el(details, 'p', 'Train to ' + skill(o) + ' before taking this job.');
      else {
        el(details, 'p', 'The workshop prepares this batch while you play. Return to My stall to deliver it within ten minutes of completion or before the listing expires. The customer pays on delivery.');
        review(card, { ...args, op: 'start' }, [], [], 'Accept commission', 'Commission started. Return to My stall to deliver.');
      }
    } else {
      const qty = field(card, 'Quantity', '1');
      const total = el(card, 'div');
      const update = () => {
        total.replaceChildren();
        const n = number(qty);
        if (!n || n > o.left) { el(total, 'b', 'Choose between 1 and ' + fmt(o.left) + '.', 'warning'); return; }
        const money = [coins(o.price * n)], stock = [goods(o, n)];
        review(total, { ...args, op: 'fill', qty: n }, selling ? money : stock, selling ? stock : money,
          (selling ? 'Buy for ' : 'Sell for ') + coinText(n * o.price), 'Order completed. Check your bank.');
      };
      qty.oninput = update;
      btn(card, 'Set full quantity', () => { qty.value = String(o.left); update(); });
      card.append(total);
      update();
    }
  }
  function bookmark(parent, o) {
    const key = line(o.item, o.q);
    const box = el(parent, 'div', '', 'stack');
    function draw() {
      box.replaceChildren();
      const active = saved.has(key);
      btn(box, active ? '★ Remove from saved' : '☆ Save item and set an alert', () => { watch(o); draw(); });
      if (!active) return;
      const limit = field(box, 'Alert when sold at or below (coins each)', saved.get(key) || '');
      limit.placeholder = 'Leave empty for no alert';
      const result = el(box, 'small', 'Alerts appear when you open or refresh the market on this device.');
      btn(box, 'Save price alert', () => {
        const price = number(limit);
        if ((limit.value && !price) || price > PRICE_LIMIT) result.textContent = 'Enter a valid price or leave blank.';
        else {
          saved.set(key, price);
          remember();
          result.textContent = price ? 'Alert set at ' + coinText(price) + '.' : 'Alert cleared.';
        }
      });
    }
    draw();
  }
  function choose(kind) {
    clear();
    heading(postTitle[kind]);
    const selling = kind === 'sell', job = kind === 'job';
    el(content, 'small', selling ? 'Choose unequipped stock from your Bag or bank. Bound items and worn copies stay with you.' :
      job ? 'Pick a recipe. You supply the raw materials and put aside the full wage.' :
        'Choose the exact item and quality to request. Your coins are held until fulfilment or cancellation.');
    const choices = new Map();
    if (selling) {
      for (const { id, q, qty } of exchangeStock(game)) if (marketItem(id)) {
        const k = line(id, q);
        choices.set(k, { item: id, q, qty: qty + (choices.get(k)?.qty || 0) });
      }
    } else if (job) {
      for (const [item, recipe] of jobRecipes()) choices.set(item, { item, recipe });
    } else {
      for (const id of Object.keys(ITEMS)) if (marketItem(id)) choices.set(id, { item: id });
    }
    const all = [...choices.values()].map(o => ({ ...o, searchName: title(o).toLowerCase() }))
      .sort((a, b) => a.searchName.localeCompare(b.searchName));
    const query = field(content, 'Find an item', '', 'search');
    query.placeholder = 'Type a name…';
    const results = el(content, 'div', '', 'list');
    let cap = 18;
    function draw() {
      const needle = query.value.trim().toLowerCase();
      const match = all.filter(o => o.searchName.includes(needle));
      results.replaceChildren();
      if (!match.length) el(results, 'p', 'No matching items found.');
      for (const o of match.slice(0, cap)) {
        const b = btn(results, '', () => editor({ ...o, kind }), 'choice');
        item(b, o, selling ? fmt(o.qty) + ' available' : job ? skill(o) : ITEMS[o.item].equip ? 'Choose quality' : 'Set quantity');
      }
      if (cap < match.length) btn(results, 'More items', () => { cap += 18; draw(); });
    }
    query.oninput = () => { cap = 18; draw(); };
    draw();
  }
  function editor(o) {
    clear();
    const job = o.kind === 'job', sell = o.kind === 'sell';
    heading(postTitle[o.kind]);
    const card = el(content, 'article', '', 'card');
    const itemLine = el(card, 'div');
    const editGrade = !job && !sell && ITEMS[o.item].equip;
    if (editGrade) {
      const selectGrade = select(card, 'Quality', [['', 'Plain'], ...QUALITY_ORDER.map(q => [q, QUALITY[q].label])], '');
      selectGrade.onchange = () => { o.q = selectGrade.value || undefined; updateItem(); update(); };
    }
    const featured = featuredBoard(o.item);
    const district = select(card, 'District board', PASAR_DISTRICTS.map(r => [r, r]), area || featured);
    el(card, 'small', featured + ' features this item first. All listings are visible island-wide.');
    const row = el(card, 'div', '', 'pair');
    const qty = field(row, 'Quantity', '1'), price = field(row, job ? 'Total wage' : 'Coins per item', '');
    const limit = job ? JOB_LIMIT : sell ? Math.min(o.qty, LOT_LIMIT) : LOT_LIMIT;
    price.placeholder = '1 or more';
    function updateItem() {
      itemLine.replaceChildren();
      item(itemLine, o, job ? skill(o) : sell ? fmt(o.qty) + ' owned' : 'Request this item');
      if (!job) { graph(itemLine, o, board); bookmark(itemLine, o); }
    }
    el(card, 'small', job ? '24-hour deadline. You receive standard goods from a qualified maker. Collect your order in My stall.' :
      'Runs for 7 days. Players can fill part of the order. Collect proceeds or close it at any time under My stall.');
    const preview = el(card, 'div', '', 'stack');
    function update() {
      preview.replaceChildren();
      const n = number(qty), cost = number(price);
      if (!n || n > limit) { el(preview, 'b', 'Enter a quantity of 1 to ' + fmt(limit) + '.', 'warning'); return; }
      const order = { kind: o.kind, item: o.item, q: o.q, qty: n, price: cost, region: district.value };
      if (job) {
        el(preview, 'b', 'Materials · ' + o.recipe.inputs.map(i => fmt(i.qty * n) + ' × ' + ITEMS[i.id].name).join(', '));
        el(preview, 'small', 'Workshop time · ' + span(jobDuration(n)));
      }
      if (!cost || cost > PRICE_LIMIT) { el(preview, 'small', 'Enter a whole coin amount up to ' + fmt(PRICE_LIMIT) + '.'); return; }
      if (!job) el(preview, 'strong', 'Full order · ' + coinText(cost * n));
      el(preview, 'small', 'The following deposit will be held until collection or cancellation.');
      review(preview, { ...order, op: 'post' }, deposit({ ...order, recipe: o.recipe }), [],
        'Confirm and post', job ? 'Commission posted. Materials and wages held.' : 'Order posted. Collect your proceeds in My stall.');
    }
    district.onchange = qty.oninput = price.oninput = update;
    updateItem();
    update();
    btn(card, 'Choose another item', () => choose(o.kind));
  }
  function home() {
    clear();
    notice(message);
    message = '';
    tabs.replaceChildren();
    const mine = board.orders.filter(o => o.mine);
    const active = board.orders.filter(o => o.making);
    const available = board.orders.filter(o => !o.mine && o.left && o.expires > now());
    const alerts = available.filter(o => o.kind === 'sell' && (saved.get(line(o.item, o.q)) || 0) >= o.price);
    const due = mine.filter(o => o.due || o.expires <= now()).length;
    const go = next => {
      tab = next;
      area = filter = search = '';
      grade = '*';
      home();
    };
    for (const [id, name] of Object.entries(kinds)) {
      const badge = id === 'own' ? due + active.length : id === 'watch' ? alerts.length : 0;
      const b = btn(tabs, name + (badge ? ' ' + badge : ''), () => go(id));
      b.setAttribute('aria-pressed', String(id === tab));
    }
    const hero = el(content, 'header', '', 'hero');
    const amount = game.inventory.count('coins') + game.bank.count('coins');
    const text = el(hero, 'span');
    el(text, 'b', coinText(amount));
    el(text, 'small', 'Bag and bank · ' + mine.length + '/' + POST_LIMIT + ' listings');
    btn(hero, 'Refresh', refresh);
    if (alerts.length && tab !== 'watch') btn(content, alerts.length + (alerts.length === 1 ? ' price alert' : ' price alerts') + ' · Show saved items', () => go('watch'), 'main');
    if (tab === 'own') {
      for (const o of active) card(content, o);
      if (!mine.length && !active.length) el(content, 'p', 'No orders yet. Sell your spare stock, request supplies or post a commission.');
      for (const o of mine) card(content, o);
      return;
    }
    if (tab === 'watch') {
      el(content, 'small', 'Save a specific item and quality on this device. Refresh to update matching offers.');
      for (const key of saved.keys()) {
        const [id, q] = key.split('/');
        if (!marketItem(id) || (q && !QUALITY[q])) continue;
        const matches = available.filter(o => o.kind !== 'job' && line(o.item, o.q) === key);
        const group = el(content, 'article', '', 'card');
        item(group, { item: id, q }, matches.length ? fmt(matches.length) + ' matching' : 'No matching orders');
        graph(group, { item: id, q }, board);
        bookmark(group, { item: id, q });
        for (const o of matches) card(group, o);
      }
      if (!saved.size) el(content, 'p', 'Use the star when reviewing an item or preparing a buy order to track it here.');
      return;
    }
    const intro = el(content, 'div', '', 'line');
    el(intro, 'h3', tab === 'job' ? 'JobLobang workshop' : tab === 'buy' ? 'Supply other players' : 'Shop the pasar malam');
    btn(intro, postTitle[tab], () => choose(tab), 'main');
    if (tab === 'job') el(content, 'small', 'Take a paid batch using customer supplies. Collect your wages by delivering it from My stall.');
    const fields = el(content, 'div', '', 'filters');
    const query = field(fields, 'Search', search, 'search');
    query.placeholder = 'Item name';
    const district = select(fields, 'District', [['', 'All boards'], ...PASAR_DISTRICTS.map(r => [r, r])], area);
    const types = tab === 'job' ? [['', 'All skills'], ['cooking', 'Cooking'], ['smithing', 'Smithing'], ['crafting', 'Crafting']] :
      [['', 'All items'], ['gear', 'Equipment'], ['other', 'Supplies']];
    const kind = select(fields, tab === 'job' ? 'Skill' : 'Type', types, filter);
    const quality = tab === 'job' ? null : select(fields, 'Quality',
      [['*', 'Any'], ['', 'Plain'], ...QUALITY_ORDER.map(q => [q, QUALITY[q].label])], grade);
    const results = el(content, 'div', '', 'stack');
    let cap = 20;
    function draw() {
      results.replaceChildren();
      if (area) el(results, 'small', DISTRICT_SPECIALTIES[area] + ' appear first on the ' + area + ' board.');
      const match = available.filter(o => o.kind === tab && (!area || o.region === area) && (!filter ||
        (tab === 'job' ? o.recipe.skill === filter : !!ITEMS[o.item].equip === (filter === 'gear'))) &&
        (grade === '*' || (o.q || '') === grade) && title(o).toLowerCase().includes(search.trim().toLowerCase()));
      match.sort((a, b) => {
        if (area) {
          const priority = Number(featuredBoard(b.item) === area) - Number(featuredBoard(a.item) === area);
          if (priority) return priority;
        }
        return tab === 'sell' ? a.price - b.price : b.price - a.price;
      });
      if (!match.length) {
        const empty = el(results, 'div', '', 'empty');
        el(empty, 'b', 'No matching offers yet');
        el(empty, 'p', 'Try another district or post your own. Your listings appear in My stall.');
        if (tab !== 'job') btn(empty, tab === 'sell' ? 'Request an item' : 'Sell spare stock', () => choose(tab === 'sell' ? 'buy' : 'sell'));
      }
      for (const o of match.slice(0, cap)) card(results, o);
      if (cap < match.length) btn(results, 'Show more', () => { cap += 20; draw(); });
    }
    const apply = () => {
      search = query.value;
      area = district.value;
      filter = kind.value;
      grade = quality?.value ?? '*';
      cap = 20;
      draw();
    };
    query.oninput = district.onchange = kind.onchange = apply;
    if (quality) quality.onchange = apply;
    draw();
  }
  function card(container, o) {
    const row = el(container, 'article', '', 'row');
    const job = o.kind === 'job';
    const held = o.lockUntil > now();
    const label = o.making && held ? (now() >= o.readyAt ? 'Deliver' : 'In progress') :
      o.mine ? (o.due ? 'Collect' : o.expires <= now() ? 'Reclaim' : 'Manage') :
      job ? (held ? 'Reserved' : 'Review job') : o.kind === 'sell' ? 'Buy' : 'Supply';
    const hint = [o.region, job ? skill(o) : kinds[o.kind], fmt(o.left || o.qty) + ' ×', span(o.expires - now())].join(' · ');
    item(row, o, hint);
    const controls = el(row, 'div', '', 'actions');
    el(controls, 'b', fmt(o.price) + (job ? ' pay' : ' each'));
    btn(controls, label, () => openOrder(o), 'main');
    if (!job && !o.mine) {
      const key = line(o.item, o.q);
      const star = btn(controls, saved.has(key) ? '★' : '☆', () => {
        watch(o);
        star.textContent = saved.has(key) ? '★' : '☆';
        star.setAttribute('aria-pressed', String(saved.has(key)));
      }, 'star');
      star.setAttribute('aria-label', 'Save ' + title(o));
      star.setAttribute('aria-pressed', String(saved.has(key)));
      if (o.kind === 'sell' && saved.get(key) >= o.price) row.classList.add('pasar-hit');
    }
  }
  ui.openModal(page === 'jobs' ? 'JobLobang' : 'Pasar malam', mount);
  ui.modal.kind = 'pasar';
}
