import { openCustomPurchase, lastOrder } from './purchaseui.js';
import { CLASS_BY_ID } from '../data/classes.js';
import { getItem } from '../data/items.js';
import { dropRarity, qualityName } from '../game/loot.js';
import { isKept } from '../game/bankkeep.js';
import { itemIconSVG, lazyIcon } from '../render/icons.js';
import { OVERSEAS_RESIDENTS } from '../data/overseasResidents.js';
import { getShop } from '../data/shops.js';
import { BANK_AMOUNT_SHORTCUTS, DEPOSIT_LOOT_SHORTCUT } from '../data/keyboard.js';
import { openEntry } from './encyclopediaui.js';
import { keyedSlots, placeSlots, showViewportRows } from './slotgrid.js';
import { depositLootButton, keepMenuItem, markKept } from './bankkeepui.js';
import { bankKitPanel } from './bankkitsui.js';
import { canCompareGear } from '../game/gearcomparison.js';
import { gearCompareButton, openGearComparison } from './gearcompareui.js';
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

/** Match the bag's search, including a copy's quality. Words can be in any order. */
export function tradeFilter(query) {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  return ({ id, q }) => {
    if (!words.length) return true;
    const name = qualityName(id, q).toLowerCase();
    return words.every((word) => name.includes(word));
  };
}

function addSearch(side, label, initial, onChange) {
  const search = document.createElement('input');
  search.type = 'text';
  search.autocomplete = 'off';
  search.className = 'bank-search';
  search.placeholder = `Search ${label}…`;
  search.setAttribute('aria-label', `Search ${label} by name or quality`);
  search.value = initial || '';
  const clear = button('×', () => { search.value = ''; search.focus(); filter(); });
  clear.className = 'bank-search-clear';
  clear.setAttribute('aria-label', `Clear ${label} search`);
  clear.hidden = !search.value;
  const filter = () => {
    clear.hidden = !search.value;
    onChange(search.value);
  };
  search.addEventListener('input', filter);
  const box = document.createElement('div');
  box.className = 'bank-search-wrap';
  box.append(search, clear);
  side.list.before(box);
  side.search = search;
}

function tradeView(body, labels, totals, initialPane = 0) {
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
  const scroll = [];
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
      scroll[root.dataset.pane] = body.scrollTop;
      root.dataset.pane = String(i);
      for (const [index, control] of [...tabs.children].entries()) {
        control.setAttribute('aria-pressed', String(index === i));
      }
      body.scrollTop = scroll[i] || 0;
    });
    tab.setAttribute('aria-pressed', String(i === initialPane));
    tab.setAttribute('aria-controls', pane.id);
    tabs.append(tab);
    return { list, empty };
  });
  root.dataset.pane = String(initialPane);
  root.append(stats, tabs, columns);
  body.replaceChildren(root);
  return { root, values, sides };
}

// Keep the item's existing artwork, quality and context actions on the row.
function itemRow(ui, id, quantity, { detail, label, total, ...options }) {
  // Long-press, right-click and Shift+F10 can inspect a banked copy without
  // withdrawing it. Keep the source row for Back, even under a quality filter.
  const original = options.menu;
  if (original && canCompareGear(id)) {
    options.menu = () => [...original(), {
      label: 'Compare with worn gear',
      fn: () => openGearComparison(ui, id, { quality: options.q, source: 'trade', trigger: el }),
    }];
  }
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
const amountKeys = Object.fromEntries(Object.entries(BANK_AMOUNT_SHORTCUTS).map(([key, value]) => [value, key]));

// The amount keys only select. The focused row's native Enter action commits.
export function chooseTradeAmount(root, key, target) {
  const amountKey = key.toUpperCase();
  if (!Object.hasOwn(BANK_AMOUNT_SHORTCUTS, amountKey) || !target?.matches?.('.trade-item:enabled') || !root.contains(target)) return false;
  const choice = target.closest('.trade-pane')?.querySelector(`[aria-keyshortcuts="${amountKey}"]`);
  if (!choice) return false;
  choice.click();
  return true;
}

// Only suggest familiar, unprotected loot or one coin. Never choose the
// first slot in the pack, which might be equipment, food or a tool.
export function journeyDeposit(game) {
  if (game.firstJourney?.phase !== 'bank') return null;
  const loot = game.firstJourney.route === 'gather' ? 'logs' : 'bones';
  return [loot, 'coins'].find(id => game.inventory.countQ(id, null) > 0 && !isKept(game, id)) || null;
}

export function depositJourneyItem(game, id) {
  if (!id || journeyDeposit(game) !== id) return false;
  game.deposit(id, 1, null);
  return game.firstJourney?.phase === 'explore';
}

function journeyBankCard(ui, root) {
  const game = ui.game;
  const box = document.createElement('section');
  box.className = 'jr-bank';
  const art = document.createElement('span');
  art.setAttribute('aria-hidden', 'true');
  const label = document.createElement('div');
  label.setAttribute('role', 'status');
  const title = document.createElement('b');
  const hint = document.createElement('span');
  label.append(title, hint);
  const action = button('', () => {});
  box.append(art, label, action);
  root.prepend(box);
  let key;
  return () => {
    const phase = game.firstJourney?.phase;
    const id = journeyDeposit(game);
    const next = phase + '/' + id;
    if (key === next) return;
    key = next;
    box.hidden = phase !== 'bank' && phase !== 'explore';
    if (box.hidden) return;
    const ready = phase === 'explore';
    box.classList.toggle('ready', ready);
    art.innerHTML = ready ? '<img src="assets/icons/ui-compass.webp" alt="" width="50" height="50">' : itemIconSVG(id || 'coins', 50);
    title.textContent = ready ? 'Deposit complete' : 'First quest · Step 2 of 3';
    hint.textContent = ready ? 'Pick a district for your last step.' :
      id ? 'One item is enough. You can withdraw it later.' : 'Choose an item from your backpack to deposit.';
    action.hidden = !ready && !id;
    action.textContent = ready ? 'Choose a district' : ({ logs: 'Deposit 1 log', coins: 'Deposit 1 coin', bones: 'Deposit 1 set of bones' })[id] || '';
    action.onclick = () => {
      if (ui.modal?.kind !== 'bank' || !box.isConnected) return;
      if (ready) {
        if (game.firstJourney?.phase === 'explore') ui.openFirstJourney();
      } else if (depositJourneyItem(game, id)) ui._refreshModalIfOpen(['bank']);
    };
  };
}

export function openBank(ui) {
  const game = ui.game;
  const slots = ui._bankSlots ??= keyedSlots();
  const packSlots = keyedSlots();
  let view;
  let withdrawQty = 1;
  const guiding = game.firstJourney?.phase === 'bank';
  let depositQty = guiding ? 1 : Infinity;
  let onlyFavourites = false;
  const star = (id) => {
    const active = ui.isBagFavourite(id);
    return { label: active ? 'Remove from favourites' : 'Add to favourites', fn: () => {
      ui.setBagFavourites([id], !active);
      ui._refreshModalIfOpen?.(['bank']);
    } };
  };
  function build(body) {
    const frame = tradeView(body, ['Bank', 'Backpack'], ['Coins banked', 'Bank value'], guiding ? 1 : 0);
    const updateJourney = guiding ? journeyBankCard(ui, frame.root) : null;
    const tracker = button('Crafting tracker', () => ui.openFeature(import('./craftingtrackerui.js'), 'openCraftingTracker'));
    tracker.className = 'craft-plan-launch';
    frame.root.querySelector('.trade-stats').after(tracker);
    tracker.after(bankKitPanel(game, (id) => ui.isBagFavourite(id)));
    const [stored, pack] = frame.sides;
    addSearch(stored, 'bank', ui._bankSearch, (text) => { ui._bankSearch = text; fill(); });
    const favourites = button('★', () => {
      onlyFavourites = !onlyFavourites;
      favourites.setAttribute('aria-pressed', String(onlyFavourites));
      fill();
    });
    favourites.className = 'bank-fav-filter';
    favourites.title = 'Show favourites only';
    favourites.setAttribute('aria-label', favourites.title);
    favourites.setAttribute('aria-pressed', 'false');
    const tools = document.createElement('div');
    tools.className = 'bank-search-tools';
    stored.list.before(tools);
    tools.append(stored.search.parentElement, favourites);
    stored.list.before(amounts('Withdraw quantity', [...presets, [Infinity, 'All']], withdrawQty, (n) => { withdrawQty = n; fill(); }, amountKeys));

    const bulk = document.createElement('div');
    bulk.className = 'trade-bulk';
    const depAll = button('Deposit all', () => game.depositAll());
    depAll.className = 'bank-deposit-all';
    const loot = depositLootButton(ui);
    bulk.append(loot, depAll);
    pack.list.before(bulk);
    addSearch(pack, 'backpack', ui._packSearch, (text) => { ui._packSearch = text; fill(); });
    pack.list.before(amounts('Deposit quantity', [...presets, [Infinity, 'Stack']], depositQty, (n) => { depositQty = n; fill(); }, amountKeys));
    return { ...frame, body, tracker, loot, depAll, updateJourney };
  }

  function fill() {
    const { values, sides: [stored, pack], body, tracker } = view;
    view.updateJourney?.();
    tracker.hidden = !game.craftingProject;
    const worth = game.bank.items.reduce((total, e) => total + (getItem(e.id)?.value || 0) * e.qty, 0);
    values[0].textContent = number.format(game.bank.count('coins'));
    values[1].textContent = coins(worth);
    const term = stored.search.value.trim();
    const matches = tradeFilter(term);
    const shown = game.bank.items.filter((slot) => (!onlyFavourites || ui.isBagFavourite(slot.id)) && matches(slot));
    // ▲ / ▼ on gear against what you wear (gearmark.js keeps each piece's mark until your gear changes).
    ui._bankMarkOf = gearMarker(game);
    const bankRows = shown.map(({ id, qty, q = null }) => {
      const amount = Math.min(withdrawQty, qty);
      const favourite = ui.isBagFavourite(id);
      return slots.get(`${id}|${q || ''}|${qty}|${amount}|${favourite}`, () => itemRow(ui, id, qty, {
        q, mark: () => ui._bankMarkOf(id, q), deferArt: true,
        detail: `${favourite ? '★ ' : ''}${number.format(qty)} banked`,
        label: `Withdraw ${number.format(amount)}`,
        onClick: () => game.withdraw(id, amount, q),
        menu: () => [
          ...[1, 5, 10].map((n) => ({ label: `Withdraw ${n}`, fn: () => game.withdraw(id, n, q) })),
          { label: `Withdraw all ${number.format(qty)}`, fn: () => game.withdraw(id, qty, q) },
          star(id),
          keepMenuItem(ui, id),
          { label: 'Info', fn: () => openEntry(ui, 'item', id) },
        ],
      }));
    });
    updateList(stored.list, bankRows, stored.search);
    showViewportRows(body, stored.list, bankRows);
    // When filtering, keep rows cached for when the player clears the search.
    if (!term && !onlyFavourites) slots.prune();
    stored.empty.hidden = bankRows.length > 0;
    stored.empty.textContent = term ? 'No matching items.' : onlyFavourites
      ? 'No favourites in the bank. Turn off ★ and hold an item to add it.' : 'Your bank is empty.';

    const packRows = [];
    // Bulk deposits always cover the backpack, including hidden matches.
    const filteringPack = !!pack.search.value.trim();
    view.depAll.textContent = filteringPack ? 'Deposit entire bag' : 'Deposit all';
    view.loot.textContent = filteringPack ? 'Deposit all loot' : 'Deposit loot';
    const inPack = tradeFilter(pack.search.value);
    for (const [index, slot] of game.inventory.slots.entries()) {
      if (!slot || !inPack(slot)) continue;
      const { id, qty, q = null } = slot;
      const amount = Math.min(depositQty, qty);
      const row = packSlots.get(`${index}|${id}|${q || ''}|${qty}|${amount}`, () => itemRow(ui, id, qty, {
        q, mark: () => ui._bankMarkOf(id, q), deferArt: true,
        detail: `${number.format(qty)} in this stack`,
        label: `Deposit ${number.format(amount)}`,
        onClick: () => game.deposit(id, amount, q),
        menu: () => [
          ...[1, 5, 10].map((n) => ({ label: `Deposit ${n}`, fn: () => game.deposit(id, n, q) })),
          { label: getItem(id).equip ? 'Deposit all of this quality' : 'Deposit all copies', fn: () => game.deposit(id, game.inventory.countQ(id, q), q) },
          star(id),
          keepMenuItem(ui, id),
        ],
      }));
      packRows.push(markKept(ui, row, id));
    }
    packSlots.prune();
    updateList(pack.list, packRows, pack.search);
    showViewportRows(body, pack.list, packRows);
    pack.empty.hidden = packRows.length > 0;
    pack.empty.textContent = filteringPack ? 'No matching items.' : 'Your backpack is empty.';
  }

  ui.openModal('Bank of Singapore', (body) => {
    if (!view) view = build(body);
    else if (!body.contains(view.root)) body.replaceChildren(view.root);
    fill();
  });
  ui.modal.kind = 'bank';
  ui.modal.bankShortcut = (key, target) => {
    if (key === DEPOSIT_LOOT_SHORTCUT.toLowerCase()) { view.loot.click(); return true; }
    return chooseTradeAmount(view.root, key, target);
  };
}

// A single common item can still be sold with one tap. Quantities, valuables
// and items on the player's keep list get an explicit review first.
export function reviewSale(game, { id, q, qty }) {
  return qty > 1 || !!q || isKept(game, id) || dropRarity(id) !== 'common';
}

export function openSaleReview(ui, shopId, rows, trigger, bulk = false) {
  const game = ui.game;
  const restore = ui.rememberModal(trigger);
  const back = () => {
    restore();
    // The restored list may be out of date even on Cancel (loot, prices).
    ui.modal.render(ui.el.modalBody);
  };
  ui.openModal('Review sale', (body) => {
    const root = document.createElement('section');
    root.className = 'trade-view sale-review';
    const note = document.createElement('p');
    note.className = 'sale-note';
    note.textContent = 'Check the items to sell. Sales are final.';
    const list = document.createElement('div');
    list.className = 'sale-lines';
    const selected = new Set();
    const total = document.createElement('strong');
    total.setAttribute('role', 'status');
    let stale = false;
    const sell = button('Confirm sale', () => {
      if (!selected.size || sell.disabled || !body.contains(root)) return;
      const [row] = selected;
      const earned = bulk ? game.sellUnrelated(shopId, [...selected])
        : game.inventory.countQ(row.id, row.q) >= row.qty && game.shopUnitPrice(shopId, row.id, 'sell') === row.price
          && game.sellItem(shopId, row.id, row.qty, false, row.q);
      if (earned) { back(); return; }
      stale = true;
      sell.disabled = true;
      total.textContent = 'Your items or prices changed. Nothing sold. Go back and review again.';
      total.className = 'sale-changed';
    });
    sell.className = 'wm-go';
    function update() {
      let count = 0, proceeds = 0;
      for (const { id, q, qty, price } of selected) {
        count += qty;
        proceeds += qty * price + (q ? 0 : game.lifePlay?.premium(id, qty, price) || 0);
      }
      total.textContent = `${number.format(count)} ${count === 1 ? 'item' : 'items'} · ${coins(proceeds)}`;
      sell.disabled = !count;
    }
    for (const row of rows) {
      const { id, q, qty, price } = row;
      const label = document.createElement('label');
      const check = document.createElement('input');
      check.type = 'checkbox';
      const kept = isKept(game, id);
      check.checked = !q && !kept;
      if (check.checked) selected.add(row);
      check.onchange = () => {
        if (check.checked) selected.add(row); else selected.delete(row);
        if (!stale) update();
      };
      const art = document.createElement('span');
      art.setAttribute('aria-hidden', 'true');
      art.innerHTML = lazyIcon(itemIconSVG(id, 36));
      const name = document.createElement('b');
      name.textContent = `${number.format(qty)} × ${qualityName(id, q)}${kept ? ' (kept)' : ''}`;
      const priceTag = document.createElement('small');
      priceTag.textContent = coins(qty * price + (q ? 0 : game.lifePlay?.premium(id, qty, price) || 0));
      label.append(check, art, name, priceTag);
      list.append(label);
    }
    if (selected.size < rows.length) note.textContent = 'Higher-quality and kept items start unticked. Tick a row to include it. Sales are final.';
    const footer = document.createElement('div');
    footer.className = 'sale-actions';
    footer.append(total, button('Cancel', back), sell);
    root.append(note, list, footer);
    body.replaceChildren(root);
    update();
  }, { back, backLabel: ui.modal.title });
  ui.modal.kind = 'sale-review';
  ui.el.modalBody.scrollTop = 0;
}

export function openShop(ui, shopId, vendorId) {
  const vendor = OVERSEAS_RESIDENTS[vendorId];
  const game = ui.game;
  const shop = getShop(shopId);
  const cls = CLASS_BY_ID[game.jobClass];
  // Rows kept between redraws (and visits), as the bank keeps its slots: every
  // purchase or sale redraws the window, and rebuilding a general store's forty
  // rows each time held the tap up for a tenth of a second on a phone.
  const shopSlots = ui._shopSlots ??= new Map();
  const slots = shopSlots.get(shopId) ?? shopSlots.set(shopId, keyedSlots()).get(shopId);
  const searches = ui._shopSearch ??= new Map();
  const filters = searches.get(shopId) || { buy: '', sell: '' };
  searches.set(shopId, filters);
  let otherGear = [];
  let view;
  // Custom always opens a review, even when revisiting the same shop.
  let buyQty = filters.custom ? 'custom' : 1;
  let sellQty = 1;
  let markOf = () => null;   // ▲ / ▼ against what you wear, taken afresh each fill (gearmark.js)

  function build(body) {
    const frame = tradeView(body, ['Buy', 'Sell'], ['Coins in backpack']);
    if (vendor) {
      const header = frame.root.querySelector('.trade-stats');
      header.style.setProperty('--vendor-picture', 'url("assets/creatures/townsfolk/' + vendorId + '.webp")');
      header.title = vendor.examine;
    }
    const [buy, sell] = frame.sides;
    addSearch(buy, 'stock', filters.buy, (text) => { filters.buy = text; fill(); });
    addSearch(sell, 'backpack', filters.sell, (text) => { filters.sell = text; fill(); });
    const help = document.createElement('small');
    help.hidden = buyQty !== 'custom';
    help.textContent = 'Choose an item to review its last amount or enter a new one.';
    const quantities = amounts('Buy quantity', [...presets, [100, '100'], ['custom', 'Custom']], buyQty, (n) => {
      buyQty = n;
      filters.custom = n === 'custom';
      help.hidden = n !== 'custom';
      fill();
    }, { ...amountKeys, 100: 'A' });
    quantities.append(help);
    buy.list.before(quantities);
    sell.list.before(amounts('Sell quantity', [...presets, [Infinity, 'All']], sellQty, (n) => { sellQty = n; fill(); }, amountKeys));
    const sellGear = cls && button('', () => openSaleReview(ui, shopId, otherGear, sellGear, true));
    if (sellGear) {
      sellGear.className = 'trade-other-gear';
      sellGear.title = "Review matching gear your class can't use. Choose what to sell.";
      sell.list.before(sellGear);
    }
    const hint = document.createElement('p');
    hint.className = 'trade-hotkeys';
    hint.innerHTML = 'Focus an item. Choose <kbd>1</kbd>, <kbd>5</kbd>, <kbd>X</kbd> (10) or <kbd>A</kbd> (buy 100 or sell all). Press <kbd>Enter</kbd> to continue.';
    frame.root.querySelector('.trade-columns').before(hint);
    return { ...frame, sellGear };
  }

  function row(id, qty, price, requested, trade, q = null) {
    const buying = trade === 'Buy';
    const custom = buying && requested === 'custom';
    const affordable = () => game.inventory.canAdd(id, Math.floor(game.inventory.count('coins') / price));
    const amount = custom ? (lastOrder({ icon: id }) || 0) : Math.min(requested, buying ? affordable() : qty);
    const short = buying && (custom ? amount > affordable() : amount < requested);
    // Everything the row shows or does follows from these (its menu works out what you can afford when opened).
    const mark = markOf(id, q);
    const verb = !buying && reviewSale(game, { id, q, qty: amount }) ? 'Review' : trade;
    const grade = buying ? '' : game.lifePlay?.stamps[id]?.join('.') || '';
    return slots.get(`${verb}|${id}|${q || ''}|${qty}|${price}|${requested}|${amount}|${mark || ''}|${short}|${grade}`, () =>
      makeRow(id, qty, price, trade, amount, affordable, mark, q, verb, custom, short));
  }

  function makeRow(id, qty, price, trade, amount, affordable, mark, q, verb, custom, short) {
    const buying = trade === 'Buy';
    const premium = n => buying || q ? 0 : game.lifePlay?.premium(id, n, price) || 0;
    const execute = (n) => {
      if (buying) return game.buyItem(shopId, id, n);
      const copy = { id, q, qty: Math.min(n, qty), price };
      if (reviewSale(game, copy)) return openSaleReview(ui, shopId, [copy], cell);
      game.sellItem(shopId, id, copy.qty, false, q);
    };
    const choose = () => {
      const unitPrice = () => game.shopUnitPrice(shopId, id, 'buy');
      openCustomPurchase(ui, cell, {
        name: getItem(id).name, icon: id, price: unitPrice, funds: () => game.inventory.count('coins'),
        available: () => Math.min(Number.MAX_SAFE_INTEGER - game.inventory.count(id),
          game.inventory.canAdd(id, Math.floor(game.inventory.count('coins') / unitPrice()))),
        buy: execute,
      });
    };
    const choices = [1, 5, 10];
    if (buying && getItem(id).tags?.some((t) => t === 'rune' || t === 'ammo')) choices.push(100, 1000);
    if (!buying && !choices.includes(qty)) choices.push(qty);
    const cell = itemRow(ui, id, qty, {
      detail: `${coins(price)} each${buying ? '' : ` · ${number.format(qty)} in pack`}`
        + (premium(amount) ? ` · +${coins(premium(amount))} quality` : '')
        + (short && amount ? (custom ? ' · Above limit' : ' · Max affordable') : ''),
      label: custom ? (amount ? `Review ${number.format(amount)}` : 'Set amount') : amount > 0 ? `${verb} ${number.format(amount)}` : 'Need coins',
      total: amount > 0 && Number.isSafeInteger(amount * price) ? coins(amount * price + premium(amount)) : '',
      mark, q,
      onClick: custom ? choose : (event) => execute(event.shiftKey && event.detail ? 10 : amount),
      menu: () => {
        const available = buying ? affordable() : qty;
        const options = [...new Set(choices.map((n) => Math.min(n, available)))].filter((n) => n > 0).map((n) => ({
          label: `${!buying && reviewSale(game, { id, q, qty: n }) ? 'Review sale of' : trade} ${number.format(n)} · ${coins(n * price + premium(n))}`, fn: () => execute(n),
        }));
        if (buying) options.push({ label: 'Buy custom amount…', fn: choose });
        return options;
      },
    });
    cell.disabled = !custom && amount < 1;
    if (!buying || !canCompareGear(id)) return cell;
    const offer = document.createElement('div');
    offer.className = 'trade-offer';
    offer.dataset.bankItem = cell.dataset.bankItem;
    offer.append(cell, gearCompareButton(ui, id, 'shop'));
    return offer;
  }

  function fill() {
    const { values, sides: [buy, sell], sellGear } = view;
    markOf = gearMarker(game);
    values[0].textContent = number.format(game.inventory.count('coins'));
    const inventory = game.saleStacks(shopId).filter(tradeFilter(filters.sell));
    const stock = shop.stock.filter(tradeFilter(filters.buy)).map(({ id }) => row(id, 0, game.shopUnitPrice(shopId, id, 'buy'), buyQty, 'Buy'));
    const offers = inventory.map(({ id, qty, price, q }) => row(id, qty, price, sellQty, 'Sell', q));
    slots.prune();
    updateList(buy.list, stock, buy.search);
    updateList(sell.list, offers, sell.search);
    buy.empty.hidden = stock.length > 0;
    buy.empty.textContent = filters.buy.trim() ? 'No matching items.' : 'Nothing is for sale here.';
    sell.empty.hidden = offers.length > 0;
    sell.empty.textContent = filters.sell.trim() ? 'No matching items.' : 'Your backpack has nothing to sell.';
    if (sellGear) {
      otherGear = inventory.filter(({ id }) => game.unrelatedToClass(id));
      sellGear.textContent = `Review ${filters.sell.trim() ? 'matching ' : ''}gear for other classes (${number.format(otherGear.length)})`;
      sellGear.disabled = !otherGear.length;
    }
  }

  const title = vendor ? vendor.name + (shopId === 'hawker' ? ' · Food stall' : ' · General store') : shop.name;
  ui.openModal(title, (body) => {
    if (!view) view = build(body);
    else if (!body.contains(view.root)) body.replaceChildren(view.root);
    fill();
  });
  ui.modal.kind = 'shop';
  ui.modal.shopId = shopId;
  ui.modal.shopShortcut = (key, target) => chooseTradeAmount(view.root, key, target);
}
