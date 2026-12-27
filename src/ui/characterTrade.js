import { exchangeArt } from './tradeModels.js';
import { ITEMS } from '../data/items.js';
import { qualityName, QUALITY } from '../game/loot.js';
import { EXCHANGE_LINES, exchangeStock, normaliseOffer } from '../game/characterExchange.js';
import { itemIconSVG } from '../render/icons.js';

const number = n => n.toLocaleString('en-SG');
const place = source => source === 'bag' ? 'Bag' : 'Bank';
const key = row => [row.source, row.id, row.q || ''].join('|');
const label = row => Object.hasOwn(ITEMS, row.id) ? qualityName(row.id, row.q) : 'Unknown item';

function tradeStock(game) {
  return new Map(exchangeStock(game).map(row => [key(row), row]));
}

export function tradeAmount(text, available) {
  if (typeof text !== 'string' || !/^\d+$/.test(text)) return 0;
  const qty = Number(text);
  return Number.isSafeInteger(qty) && qty > 0 && qty <= available ? qty : 0;
}

function el(parent, tag, style, text) {
  const node = document.createElement(tag);
  if (style) node.className = style;
  if (text != null) node.textContent = text;
  parent.append(node);
  return node;
}

function action(parent, name, click, style) {
  const button = el(parent, 'button', style, name);
  button.type = 'button';
  button.onclick = click;
  return button;
}

function item(parent, row, subtitle) {
  const art = el(parent, 'span', 'ct-art');
  art.setAttribute('aria-hidden', 'true');
  if (Object.hasOwn(ITEMS, row.id)) art.innerHTML = itemIconSVG(row.id, 36);
  if (row.q && Object.hasOwn(QUALITY, row.q)) art.style.borderColor = QUALITY[row.q].color;
  const details = el(parent, 'span', 'ct-details');
  el(details, 'strong', '', label(row));
  if (subtitle) el(details, 'small', '', subtitle);
}

function offer(parent, title, rows, confirmed, receiving, dest) {
  const section = el(parent, 'div', receiving ? 'ct-card ct-in' : 'ct-card');
  const head = el(section, 'div', 'ct-line');
  el(head, 'strong', '', title);
  if (confirmed) el(head, 'span', 'ct-badge', 'Confirmed');
  if (!rows.length) el(section, 'small', '', 'Nothing');
  for (const row of rows) {
    const box = el(section, 'div', 'ct-row');
    item(box, row, receiving ? 'Into your ' + place(dest) : 'From your ' + place(row.source));
    el(box, 'b', 'ct-qty', '× ' + number(row.qty));
  }
}

export function renderCharacterReceipts(parent, receipts = []) {
  if (!Array.isArray(receipts) || !receipts.length) return;
  const section = el(parent, 'section', 'ct-trade');
  el(section, 'h3', '', 'Bag and bank receipts');
  for (const receipt of receipts.slice(0, 5)) {
    if (!receipt || !Array.isArray(receipt.sent) || !Array.isArray(receipt.received)) continue;
    try { normaliseOffer(receipt.sent); normaliseOffer(receipt.received); } catch { continue; }
    const entry = el(section, 'details', 'ct-receipt');
    const title = el(entry, 'summary');
    el(title, 'span', '', receipt.name);
    el(title, 'small', '', new Date(receipt.at).toLocaleString('en-SG', { dateStyle: 'short', timeStyle: 'short' }));
    offer(entry, 'You sent', receipt.sent, false, false);
    offer(entry, 'You received', receipt.received, false, true, receipt.dest);
  }
}

// Keep typed quantities and filter state local to the editor. The other
// player sees only offers the player explicitly posts.
function picker(root, draft, game, post, back) {
  let stock = tradeStock(game);
  const { rows } = draft;
  const card = el(root, 'div', 'ct-card ct-picker');
  const sources = el(card, 'div', 'ct-pair');
  const search = el(card, 'input');
  search.type = 'search';
  search.placeholder = 'Search items or quality';
  search.value = draft.query;
  search.setAttribute('aria-label', 'Search tradeable items');
  const filters = el(card, 'div', 'ct-filter');
  const list = el(card, 'div', 'ct-list');
  const message = el(card, 'small', 'ct-warning');
  message.setAttribute('role', 'status');
  message.hidden = true;
  const hint = el(card, 'small');
  const destination = el(root, 'div', 'ct-line');
  el(destination, 'strong', '', 'Receive in');
  const select = el(destination, 'select');
  select.setAttribute('aria-label', 'Where to receive items');
  select.add(new Option('Bank', 'bank'));
  select.add(new Option('Bag', 'bag'));
  select.value = draft.dest;
  const incoming = el(root, 'div', 'ct-preview');
  function destinationPreview() {
    incoming.replaceChildren();
    if (draft.getting.length) offer(incoming, 'You receive', draft.getting, draft.theyConfirmed, true, draft.dest);
    else incoming.hidden = true;
  }
  select.onchange = () => { draft.dest = select.value; destinationPreview(); };
  const actions = el(root, 'div', 'ct-pair');
  action(actions, 'Back', back);
  const submit = action(actions, 'Update offer', publish, 'is-primary');
  el(root, 'small', '', 'Updating your offer clears both confirmations.');
  root.append(incoming);
  destinationPreview();
  function warn(text) {
    message.textContent = text;
    message.hidden = !text;
  }
  function publish() {
    stock = tradeStock(game);
    for (const [id, row] of rows) {
      if ((stock.get(id)?.qty || 0) < row.qty) {
        draft.category = 'Selected';
        draft.query = search.value = '';
        refresh();
        warn('Your ' + place(row.source) + ' changed. Reduce or remove ' + label(row) + '.');
        return;
      }
    }
    try {
      const items = rows.size ? normaliseOffer([...rows.values()]) : [];
      post('offer', { items, dest: draft.dest });
    } catch (error) { warn(error.message); }
  }

  function change(row, qty) {
    if (qty > 0) rows.set(key(row), { ...row, qty });
    else rows.delete(key(row));
    warn('');
    refresh(true);
  }
  function quantity(button, row, available) {
    const chosen = rows.get(key(row))?.qty || 0;
    if (!chosen && rows.size >= EXCHANGE_LINES) return warn('Remove a stack from Selected before adding another.');
    if (available <= 1 && chosen <= 1) return change(row, chosen ? 0 : 1);
    warn('');
    list.querySelector('.ct-amount')?.remove();
    const box = document.createElement('div');
    box.className = 'ct-amount';
    button.after(box);
    submit.disabled = true;
    const field = el(box, 'input');
    Object.assign(field, { type: 'text', inputMode: 'numeric', value: String(chosen || 1), maxLength: 16 });
    field.setAttribute('aria-label', 'How many ' + label(row));
    const quick = el(box, 'div', 'ct-pair');
    action(quick, 'Half', () => { field.value = String(Math.max(1, Math.floor(available / 2))); });
    action(quick, 'All', () => { field.value = String(available); });
    const controls = el(box, 'div', 'ct-pair ct-wide');
    action(controls, chosen ? 'Remove' : 'Back', () => {
      if (chosen) change(row, 0);
      else { box.remove(); submit.disabled = false; button.focus(); }
    });
    const apply = action(controls, chosen ? 'Set amount' : 'Add', () => {
      const qty = tradeAmount(field.value, available);
      if (!qty) {
        field.setCustomValidity('Choose a whole number from 1 to ' + number(available) + '.');
        field.reportValidity();
        return;
      }
      change(row, qty);
    }, 'is-primary');
    field.oninput = () => field.setCustomValidity('');
    field.onkeydown = e => {
      if (e.key === 'Enter') { e.preventDefault(); apply.click(); }
    };
    field.focus({ preventScroll: true });
    field.select();
    box.scrollIntoView({ block: 'nearest' });
  }

  function choose(where, group) {
    draft.where = where;
    draft.category = group;
    draft.query = search.value = '';
    warn('');
    refresh();
  }
  const locations = ['bag', 'bank'].map(source =>
    action(sources, place(source), () => choose(source, draft.category === 'Selected' ? 'All' : draft.category)));
  const groups = ['All', 'Gear', 'Coins', 'Selected'];
  const categories = groups.map(group =>
    action(filters, group, () => choose(draft.where, group)));
  search.oninput = () => { draft.query = search.value; refresh(); };
  let limit = 24;
  function refresh(keepScroll = false) {
    const previous = keepScroll ? list.scrollTop : 0;
    if (!keepScroll) limit = 24;
    submit.disabled = false;
    const selected = draft.category === 'Selected';
    locations.forEach((b, i) => b.setAttribute('aria-pressed', String(!selected && (i ? 'bank' : 'bag') === draft.where)));
    categories.forEach((b, i) => b.setAttribute('aria-pressed', String(groups[i] === draft.category)));
    categories[3].textContent = 'Selected ' + rows.size;
    const query = draft.query.trim().toLowerCase();
    const visible = [...(selected ? rows : stock).values()].filter(row =>
      (selected || row.source === draft.where) && (draft.category !== 'Gear' || ITEMS[row.id].equip) &&
      (draft.category !== 'Coins' || row.id === 'coins') && (!query || label(row).toLowerCase().includes(query)));
    visible.sort((a, b) => Number(b.id === 'coins') - Number(a.id === 'coins'));
    hint.textContent = selected ? 'Across Bag and Bank · ' + rows.size + ' of ' + EXCHANGE_LINES + ' stacks selected.' :
      'Unequip gear first. Bound items and partly worn tools stay with you.';
    list.replaceChildren();
    if (!visible.length) el(list, 'p', '', selected && !query ? 'No stacks selected yet.' : 'No matching items here.');
    let offset = 0;
    function more() {
      const end = Math.min(visible.length, limit);
      for (; offset < end; offset++) {
        const row = visible[offset], id = key(row);
        const available = stock.get(id)?.qty || 0;
        const chosen = rows.get(id)?.qty || 0;
        const button = action(list, '', () => available ? quantity(button, row, available) : change(row, 0), 'ct-row');
        button.setAttribute('aria-pressed', String(!!chosen));
        item(button, row, place(row.source) + ' · ' + number(available) + ' owned');
        el(button, 'b', 'ct-qty', !available ? 'Remove' : chosen ? '× ' + number(chosen) : '+');
      }
      if (offset < visible.length) {
        const load = action(list, 'More items · ' + (visible.length - offset), () => { limit += 24; load.remove(); more(); });
      }
    }
    more();
    list.scrollTop = previous;
    submit.textContent = 'Update · ' + rows.size + '/' + EXCHANGE_LINES;
  }
  refresh();
}

export function createCharacterTrade(parent, send, game) {
  const root = el(parent, 'section', 'ct-trade');
  root.setAttribute('aria-label', 'Bag and bank exchange');
  let trade, draft, review = false, ticker, banner = '', exhibit, art={};

  function render() {
    clearInterval(ticker);
    exhibit?.remove();exhibit=null;
    root.replaceChildren();
    const shown = trade;
    const { id, rev, peer, incoming, offer: giving, theirOffer: getting, dest, status } = shown;
    // Keep button callbacks bound to the offer the user actually reviewed.
    function post(action, extra) {
      if (shown !== trade || status === 'settling') return;
      if (send({ op: 'trade.' + action, id, rev, ...extra }) && action === 'offer') draft = null;
    }
    const header = el(root, 'div', 'ct-line');
    el(header, 'h3', '', 'Trade with ' + peer.name);
    if (status === 'settling') {
      el(root, 'strong', 'ct-badge', 'Finalising exchange…').setAttribute('role', 'status');
      el(root, 'p', '', 'Both players confirmed. Please wait while both saves are updated.');
    } else {
      const timer = el(header, 'span', 'ct-badge');
      function countdown() {
        const left = Math.max(0, Math.ceil((shown.expires - Date.now()) / 1000));
        timer.textContent = left + 's left';
        timer.classList.toggle('ct-urgent', left <= 10);
      }
      countdown();
      ticker = setInterval(countdown, 1000);
    }
    if (status === 'pending') {
      el(root, 'strong', '', 'Bag and bank exchange');
      el(root, 'p', '', incoming ? 'Accept to compare offers of items, equipment or coins. Only your offered stacks are visible.' :
        'Waiting for ' + peer.name + ' to accept your invitation.');
      el(root, 'small', '', 'Stay nearby. Both players must confirm before anything moves.');
      const row = el(root, 'div', 'ct-pair');
      action(row, incoming ? 'Decline' : 'Cancel invite', () => post('cancel'));
      if (incoming) action(row, 'Accept', () => post('accept'), 'is-primary');
      return;
    }
    try {
      normaliseOffer(giving);
      normaliseOffer(getting);
    } catch {
      el(root, 'p', 'ct-warning', 'This offer contains an unavailable item. Ask your partner to update their offer.');
      if (status !== 'settling') action(root, 'Cancel trade', () => post('cancel'), 'ct-cancel');
      return;
    }
    if (banner) el(root, 'p', 'ct-warning', banner).setAttribute('role', 'status');
    if (draft) {
      draft.getting = getting;
      draft.theyConfirmed = shown.theyConfirmed;
      picker(root, draft, game, post, () => { draft = null; banner = ''; render(); });
    } else {
      offer(root, 'You give', giving, shown.confirmed, false);
      offer(root, 'You receive', getting, shown.theyConfirmed, true, dest);
      if (status === 'settling') return;
      exhibit=exchangeArt(game,root,giving,getting,dest,art);
      if (giving.some(row => ITEMS[row.id]?.equip) || getting.some(row => ITEMS[row.id]?.equip)) {
        el(root, 'small', '', 'Equipment keeps its quality. Mastery, refinements, glyphs and enchantments stay with their owners.');
      }
      if (shown.confirmed) {
        el(root, 'p', '', 'Waiting for ' + peer.name + '. Any change clears both confirmations.');
        action(root, 'Withdraw approval', () => post('offer', { items: giving, dest }));
      } else if (review) {
        const gift = giving.length && !getting.length;
        if (giving.length) el(root, 'small', '', peer.name + ' receives your offer in their ' + place(shown.theirDest) + '.');
        el(root, 'strong', gift ? 'ct-warning' : 'ct-note', gift ?
          'You will give these items to ' + peer.name + ' and receive nothing in return.' :
          'Check the amounts and item quality. The exchange is final once both players confirm.');
        const row = el(root, 'div', 'ct-pair');
        action(row, 'Back', () => { review = false; render(); });
        action(row, gift ? 'Confirm gift' : 'Confirm trade', () => post('confirm'), gift ? 'ct-gift' : 'is-primary');
      } else {
        el(root, 'small', '', 'Receive in ' + place(dest) + '. Change this when editing your offer.');
        const row = el(root, 'div', 'ct-pair');
        action(row, giving.length || getting.length ? 'Edit offer' : 'Add items', () => {
          draft = { rows: new Map(giving.map(row => [key(row), row])), dest, category: 'All', where: giving[0]?.source || 'bag', query: '' };
          banner = '';
          render();
        }, !giving.length && !getting.length ? 'is-primary' : '');
        const reviewButton = action(row, 'Review', () => {
          const stock = tradeStock(game);
          const short = giving.find(row => (stock.get(key(row))?.qty || 0) < row.qty);
          review = !short;
          banner = short ? 'You no longer have enough ' + label(short) + '. Edit your offer first.' : '';
          render();
          root.scrollIntoView({ block: 'start' });
        }, 'is-primary');
        reviewButton.disabled = !giving.length && !getting.length;
      }
    }
    action(root, 'Cancel trade', () => post('cancel'), 'ct-cancel');
  }

  return {
    update(next) {
      if (!next) return;
      if (trade?.id === next.id && trade.rev === next.rev && trade.status === next.status &&
          trade.confirmed === next.confirmed && trade.theyConfirmed === next.theyConfirmed) return;
      const revised = trade?.id === next.id && trade.status === 'open' && next.rev !== trade.rev;
      if(trade?.id!==next.id||revised)art={};
      if (trade?.id !== next.id || next.status !== 'open' || next.confirmed) draft = null;
      if (!trade || trade.id !== next.id || revised || next.confirmed || next.status !== 'open') review = false;
      banner = revised && next.status === 'open' ? 'Offer updated. Check both sides again before confirming.' : '';
      trade = next;
      render();
    },
    destroy() { clearInterval(ticker);exhibit?.remove();trade = null; root.remove(); },
  };
}
