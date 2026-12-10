import { CLASS_BY_ID } from '../data/classes.js';
import { getItem } from '../data/items.js';
import { qualityName } from '../game/loot.js';
import { getShop } from '../data/shops.js';
import { BANK_AMOUNT_SHORTCUTS, DEPOSIT_LOOT_SHORTCUT } from '../data/keyboard.js';
import { openEntry } from './encyclopediaui.js';
import { keyedSlots, placeSlots, showViewportRows } from './slotgrid.js';
import { depositLootButton, keepMenuItem, markKept } from './bankkeepui.js';
import { bankKitPanel } from './bankkitsui.js';
import { openCraftingTracker } from './craftingtrackerui.js';
import { canCompareGear } from '../game/gearcomparison.js';
import { gearCompareButton } from './gearcompareui.js';
import { gearMarker } from '../game/gearmark.js';

const number = new Intl.NumberFormat('en-GB');
const coins = (n) => `${number.format(n)} coins`;

function button(label, select) {
  const el = document.createElement('button');
  el.type = 'button';
  el.textContent = label;
  el.onclick = select;
  return el;
}

function amounts(label, choices, initial, select, shortcuts = {}) {
  const wrap = document.createElement('div');
  wrap.className = 'trade-amounts';
  const caption = document.createElement('b');
  caption.textContent = label;
  const group = document.createElement('div');
  group.className = 'trade-chips';
  group.setAttribute('role', 'group');
  group.setAttribute('aria-label', label);
  let choice = initial;
  const buttons = choices.map(([value, text]) => {
    const el = button(text, () => {
      if (choice === value) return;
      choice = value;
      for (const [amount, control] of buttons) control.setAttribute('aria-pressed', String(amount === value));
      select(value);
    });
    if (shortcuts[value]) {
      el.setAttribute('aria-keyshortcuts', shortcuts[value]);
      el.title = `Choose ${text} (${shortcuts[value]} on a focused item)`;
    }
    el.setAttribute('aria-pressed', String(choice === value));
    group.append(el);
    return [value, el];
  });
  wrap.append(caption, group);
  return wrap;
}

function tradeView(body, labels, totals) {
  const root = document.createElement('div');
  root.className = 'trade-view';
  const stats = document.createElement('dl');
  stats.className = 'trade-stats';
  const values = totals.map((label) => {
    const stat = document.createElement('div');
    const caption = document.createElement('dt');
    caption.textContent = label;
    const value = document.createElement('dd');
    stat.append(caption, value);
    stats.append(stat);
    return value;
  });
  const tabs = document.createElement('div');
  tabs.className = 'trade-tabs trade-chips';
  tabs.setAttribute('role', 'group');
  tabs.setAttribute('aria-label', labels.join(' or '));
  const columns = document.createElement('div');
  columns.className = 'trade-columns';
  const sides = labels.map((label, i) => {
    const pane = document.createElement('section');
    pane.className = 'trade-pane';
    pane.id = `trade-pane-${i}`;
    pane.setAttribute('aria-label', label);
    const title = document.createElement('h3');
    title.textContent = label;
    const list = document.createElement('div');
    list.className = 'trade-list';
    const empty = document.createElement('p');
    empty.className = 'trade-empty';
    empty.setAttribute('role', 'status');
    pane.append(title, list, empty);
    columns.append(pane);
    const tab = button(label, () => {
      if (root.dataset.pane === String(i)) return;
      root.dataset.pane = String(i);
      for (const [index, control] of [...tabs.children].entries()) {
        control.setAttribute('aria-pressed', String(index === i));
      }
      body.scrollTop = 0;
    });
    tab.setAttribute('aria-pressed', String(i === 0));
    tab.setAttribute('aria-controls', pane.id);
    tabs.append(tab);
    return { list, empty };
  });
  root.dataset.pane = '0';
  root.append(stats, tabs, columns);
  body.replaceChildren(root);
  return { root, values, sides };
}

// Keep the item's existing artwork, quality and context actions on the row.
function itemRow(ui, id, quantity, { detail, label, total, ...options }) {
  const el = ui._cell(id, quantity, { ...options, action: label });
  el.classList.add('trade-item');
  el.firstElementChild.classList.add('trade-icon');
  el.querySelector('.qty')?.remove();
  const name = qualityName(id, options.q);
  el.setAttribute('aria-label', `${name}. ${detail}. ${label}${total ? `, ${total}` : ''}.`);
  const item = document.createElement('span');
  item.className = 'trade-name';
  const labelEl = document.createElement('b');
  labelEl.textContent = name;
  const meta = document.createElement('small');
  meta.textContent = detail;
  item.append(labelEl, meta);
  const action = document.createElement('span');
  action.className = 'trade-action';
  const caption = document.createElement('b');
  caption.className = 'trade-verb';
  caption.textContent = label;
  action.append(caption);
  if (total) {
    const value = document.createElement('small');
    value.className = 'trade-price';
    value.textContent = total;
    action.append(value);
  }
  // Name and action share one wrapping line, so the action pills drop under
  // the name when the row is too narrow for both (styles/shopwindows.css).
  const body = document.createElement('span');
  body.className = 'trade-body';
  body.append(item, action);
  el.append(body);
  return el;
}

// Transactions can remove the focused item. Retain it, or move focus to a
// nearby item without scrolling the player away from the current list.
function updateList(list, rows, fallback) {
  const active = document.activeElement;
  const row = active?.closest('.trade-offer') || active;
  const index = row?.parentElement === list ? [...list.children].indexOf(row) : -1;
  placeSlots(list, rows);
  if (index >= 0 && document.activeElement !== active) {
    const focusOf = (el) => {
      if (!el.classList.contains('trade-offer')) return el.disabled ? null : el;
      const compare = el.querySelector('.gc-trigger');
      return active.classList.contains('gc-trigger') ? compare : el.querySelector('.trade-item:enabled') || compare;
    };
    const same = rows.find((el) => el.dataset.bankItem === row.dataset.bankItem && focusOf(el));
    const next = (same && focusOf(same)) || rows.slice(index).map(focusOf).find(Boolean)
      || rows.map(focusOf).findLast(Boolean) || fallback;
    next.focus({ preventScroll: true });
  }
}

const presets = [[1, '1'], [5, '5'], [10, '10']];
const bankAmountKeys = Object.fromEntries(Object.entries(BANK_AMOUNT_SHORTCUTS).map(([key, value]) => [value, key]));

export function openBank(ui) {
  const game = ui.game;
  const slots = ui._bankSlots ??= keyedSlots();
  const packSlots = keyedSlots();
  let view;
  let withdrawQty = 1;
  let depositQty = Infinity;
  function build(body) {
    const frame = tradeView(body, ['Bank', 'Backpack'], ['Coins banked', 'Bank value']);
    const tracker = button('Crafting tracker', () => openCraftingTracker(ui));
    tracker.className = 'craft-plan-launch';
    frame.root.querySelector('.trade-stats').after(tracker);
    tracker.after(bankKitPanel(game));
    const [stored, pack] = frame.sides;
    const search = document.createElement('input');
    search.type = 'text';
    search.className = 'bank-search';
    search.placeholder = 'Search bank…';
    search.setAttribute('aria-label', 'Search the bank');
    search.value = ui._bankSearch || '';
    const filter = () => { ui._bankSearch = search.value; fill(); };
    search.addEventListener('input', filter);
    const clear = button('×', () => { search.value = ''; search.focus(); filter(); });
    clear.className = 'bank-search-clear';
    clear.setAttribute('aria-label', 'Clear bank search');
    const searchBox = document.createElement('div');
    searchBox.className = 'bank-search-wrap';
    searchBox.append(search, clear);
    const withdraw = amounts('Withdraw quantity', [...presets, [Infinity, 'All']], withdrawQty, (n) => { withdrawQty = n; fill(); }, bankAmountKeys);
    stored.list.before(searchBox, withdraw);

    const bulk = document.createElement('div');
    bulk.className = 'trade-bulk';
    const depAll = button('Deposit all', () => game.depositAll());
    depAll.className = 'bank-deposit-all';
    const loot = depositLootButton(ui);
    bulk.append(loot, depAll);
    const deposit = amounts('Deposit quantity', [...presets, [Infinity, 'Stack']], depositQty, (n) => { depositQty = n; fill(); }, bankAmountKeys);
    pack.list.before(bulk, deposit);
    return { ...frame, body, search, clear, depAll, tracker, loot, withdraw, deposit };
  }

  function fill() {
    const { values, sides: [stored, pack], body, search, clear, depAll, tracker } = view;
    tracker.hidden = !game.craftingProject;
    const worth = game.bank.items.reduce((total, e) => total + (getItem(e.id)?.value || 0) * e.qty, 0);
    values[0].textContent = number.format(game.bank.count('coins'));
    values[1].textContent = coins(worth);
    const term = search.value.trim().toLowerCase();
    clear.hidden = !search.value;
    const shown = game.bank.items.filter(({ id }) => !term || getItem(id).name.toLowerCase().includes(term));
    // ▲ / ▼ on gear against what you wear (gearmark.js keeps each piece's mark until your gear changes).
    ui._bankMarkOf = gearMarker(game);
    const bankRows = shown.map(({ id, qty, q = null }) => {
      const amount = Math.min(withdrawQty, qty);
      return slots.get(`${id}|${q || ''}|${qty}|${amount}`, () => itemRow(ui, id, qty, {
        q, mark: () => ui._bankMarkOf(id, q), deferArt: true,
        detail: `${number.format(qty)} banked`,
        label: `Withdraw ${number.format(amount)}`,
        onClick: () => game.withdraw(id, amount, q),
        menu: () => [
          ...[1, 5, 10].map((n) => ({ label: `Withdraw ${n}`, fn: () => game.withdraw(id, n, q) })),
          { label: `Withdraw all ${number.format(qty)}`, fn: () => game.withdraw(id, qty, q) },
          keepMenuItem(ui, id),
          { label: 'Info', fn: () => openEntry(ui, 'item', id) },
        ],
      }));
    });
    updateList(stored.list, bankRows, search);
    showViewportRows(body, stored.list, bankRows);
    // When filtering, keep rows cached for when the player clears the search.
    if (!term) slots.prune();
    stored.empty.hidden = bankRows.length > 0;
    stored.empty.textContent = term ? 'No matching items.' : 'Your bank is empty.';

    const packRows = [];
    for (const [index, slot] of game.inventory.slots.entries()) {
      if (!slot) continue;
      const { id, qty, q = null } = slot;
      const amount = Math.min(depositQty, qty);
      const row = packSlots.get(`${index}|${id}|${q || ''}|${qty}|${amount}`, () => itemRow(ui, id, qty, {
        q, mark: () => ui._bankMarkOf(id, q), deferArt: true,
        detail: `${number.format(qty)} in this stack`,
        label: `Deposit ${number.format(amount)}`,
        onClick: () => game.deposit(id, amount, q),
        menu: () => [
          ...[1, 5, 10].map((n) => ({ label: `Deposit ${n}`, fn: () => game.deposit(id, n, q) })),
          { label: 'Deposit all copies', fn: () => game.deposit(id, game.inventory.count(id)) },
          keepMenuItem(ui, id),
        ],
      }));
      packRows.push(markKept(ui, row, id));
    }
    packSlots.prune();
    updateList(pack.list, packRows, depAll);
    showViewportRows(body, pack.list, packRows);
    pack.empty.hidden = packRows.length > 0;
    pack.empty.textContent = 'Your backpack is empty.';
  }

  ui.openModal('Bank of Singapore', (body) => {
    if (!view || !body.contains(view.root)) view = build(body);
    fill();
  });
  ui.modal.kind = 'bank';
  ui.modal.bankShortcut = (key, target) => {
    if (key === DEPOSIT_LOOT_SHORTCUT.toLowerCase()) { view.loot.click(); return true; }
    const amountKey = key.toUpperCase();
    if (!Object.hasOwn(BANK_AMOUNT_SHORTCUTS, amountKey) || !target?.matches?.('.trade-item:enabled')) return false;
    const [stored, pack] = view.sides;
    const amounts = stored.list.contains(target) ? view.withdraw : pack.list.contains(target) ? view.deposit : null;
    const choice = amounts?.querySelector(`[aria-keyshortcuts="${amountKey}"]`);
    if (!choice) return false;
    choice.click();
    return true;
  };
}

export function openShop(ui, shopId) {
  const game = ui.game;
  const shop = getShop(shopId);
  const cls = CLASS_BY_ID[game.jobClass];
  // Rows kept between redraws (and visits), as the bank keeps its slots: every
  // purchase or sale redraws the window, and rebuilding a general store's forty
  // rows each time held the tap up for a tenth of a second on a phone.
  const shopSlots = ui._shopSlots ??= new Map();
  const slots = shopSlots.get(shopId) ?? shopSlots.set(shopId, keyedSlots()).get(shopId);
  let view;
  let buyQty = 1;
  let sellQty = 1;
  let markOf = () => null;   // ▲ / ▼ against what you wear, taken afresh each fill (gearmark.js)

  function build(body) {
    const frame = tradeView(body, ['Buy', 'Sell'], ['Coins in backpack']);
    const [buy, sell] = frame.sides;
    const buyAmounts = amounts('Buy quantity', [...presets, [100, '100']], buyQty, (n) => { buyQty = n; fill(); });
    buy.list.before(buyAmounts);
    const sellAmounts = amounts('Sell quantity', [...presets, [Infinity, 'All']], sellQty, (n) => { sellQty = n; fill(); });
    sell.list.before(sellAmounts);
    const sellGear = cls && button('', () => game.sellUnrelated(shopId));
    if (sellGear) {
      sellGear.className = 'trade-other-gear';
      sellGear.title = "Sells the weapons, armour, accessories and arrows your class can't use";
      sell.list.before(sellGear);
    }
    const hint = document.createElement('p');
    hint.className = 'trade-hotkeys';
    hint.innerHTML = 'Point at an item and press <kbd>1</kbd>, <kbd>5</kbd>, <kbd>X</kbd> (10) or <kbd>A</kbd> (buy 100 or sell all).';
    frame.root.querySelector('.trade-columns').before(hint);
    return { ...frame, sellGear, buyAmounts, sellAmounts };
  }

  function row(id, qty, price, requested, trade) {
    const buying = trade === 'Buy';
    const affordable = () => game.inventory.canAdd(id, Math.floor(game.inventory.count('coins') / price));
    const amount = Math.min(requested, buying ? affordable() : qty);
    // Everything the row shows or does follows from these (its menu works out what you can afford when opened).
    const mark = markOf(id);
    return slots.get(`${trade}|${id}|${qty}|${price}|${requested}|${amount}|${mark || ''}`, () => makeRow(id, qty, price, requested, trade, amount, affordable, mark));
  }

  function makeRow(id, qty, price, requested, trade, amount, affordable, mark) {
    const buying = trade === 'Buy';
    const execute = (n) => buying ? game.buyItem(shopId, id, n) : game.sellItem(shopId, id, n);
    const choices = [1, 5, 10];
    if (buying && getItem(id).tags?.some((t) => t === 'rune' || t === 'ammo')) choices.push(100, 1000);
    if (!buying && !choices.includes(qty)) choices.push(qty);
    const cell = itemRow(ui, id, qty, {
      detail: `${coins(price)} each${buying ? '' : ` · ${number.format(qty)} in pack`}`,
      label: amount > 0 ? `${trade} ${number.format(amount)}` : 'Need coins',
      total: amount > 0 ? coins(amount * price) : '',
      mark,
      onClick: (event) => execute(event.shiftKey ? 10 : requested === Infinity ? qty : requested),
      menu: () => {
        const available = buying ? affordable() : qty;
        return [...new Set(choices.map((n) => Math.min(n, available)))].filter((n) => n > 0).map((n) => ({
          label: `${trade} ${number.format(n)} · ${coins(n * price)}`, fn: () => execute(n),
        }));
      },
    });
    cell.classList.add('hot');
    cell._hot = (n) => execute(n === Infinity ? (buying ? 100 : qty) : n);
    cell.disabled = amount < 1;
    if (!buying || !canCompareGear(id)) return cell;
    const offer = document.createElement('div');
    offer.className = 'trade-offer';
    offer.dataset.bankItem = cell.dataset.bankItem;
    offer.append(cell, gearCompareButton(ui, id, 'shop'));
    return offer;
  }

  function fill() {
    const { values, sides: [buy, sell], sellGear, buyAmounts, sellAmounts } = view;
    markOf = gearMarker(game);
    values[0].textContent = number.format(game.inventory.count('coins'));
    const inventory = new Map();
    for (const slot of game.inventory.slots) {
      if (!slot || slot.id === 'coins') continue;
      inventory.set(slot.id, (inventory.get(slot.id) || 0) + slot.qty);
    }
    const stock = shop.stock.map(({ id }) => row(id, 0, game.shopUnitPrice(shopId, id, 'buy'), buyQty, 'Buy'));
    const offers = [...inventory].map(([id, qty]) => row(id, qty, game.shopUnitPrice(shopId, id, 'sell'), sellQty, 'Sell'));
    slots.prune();
    updateList(buy.list, stock, buyAmounts.querySelector('[aria-pressed="true"]'));
    updateList(sell.list, offers, sellAmounts.querySelector('[aria-pressed="true"]'));
    buy.empty.hidden = stock.length > 0;
    buy.empty.textContent = 'Nothing is for sale here.';
    sell.empty.hidden = offers.length > 0;
    sell.empty.textContent = 'Your backpack has nothing to sell.';
    if (sellGear) {
      const n = [...inventory.keys()].filter((id) => game.unrelatedToClass(id)).length;
      sellGear.textContent = `Sell gear for other classes (${number.format(n)} types)`;
      sellGear.disabled = n === 0;
    }
  }

  ui.openModal(shop.name, (body) => {
    if (!view || !body.contains(view.root)) view = build(body);
    fill();
  });
  ui.modal.kind = 'shop';
  ui.modal.shopId = shopId;
}
