import { raidArt } from './tradeModels.js';
import { LOOT_KEYS, LOOT, RELICS, RELIC_COST, hasOffer } from '../arena/islandLoot.js';

const format = n => n.toLocaleString('en-SG');
function summary(items) {
  return LOOT_KEYS.filter(k => items[k]).map(k => LOOT[k].name + ' × ' + format(items[k])).join(' · ') || 'Nothing';
}

function el(parent, tag, css, label) {
  const node = document.createElement(tag);
  if (css) node.className = css;
  if (label != null) node.textContent = label;
  parent.append(node);
  return node;
}

function button(parent, label, onClick, primary = false) {
  const control = el(parent, 'button', primary ? 'iv-action' : '', label);
  control.type = 'button';
  control.onclick = onClick;
  return control;
}

function icon(parent, item) {
  const image = el(parent, 'img', 'iv-icon');
  image.src = 'assets/icons/item-' + LOOT[item].icon + '.webp';
  image.alt = '';
  image.width = image.height = 40;
}

function offer(parent, items, label, ready) {
  const section = el(parent, 'div', 'iv-offer');
  const row = el(section, 'div', 'iv-line');
  el(row, 'strong', '', label);
  if (ready) el(row, 'span', 'iv-tag', 'Confirmed');
  if (!hasOffer(items)) el(section, 'small', '', 'Nothing');
  for (const k of LOOT_KEYS) if (items[k]) {
    const line = el(section, 'div', 'iv-item');
    icon(line, k);
    el(line, 'span', '', LOOT[k].name);
    el(line, 'strong', '', '× ' + format(items[k]));
  }
}

export function createTradeView(parent, send, game) {
  let exhibit, art={};
  const root = el(parent, 'section', 'is-vault');
  root.setAttribute('aria-label', 'Raid trade and vault');
  let state, ticker, editing, review, notice = '', quote = '';
  const setNotice = text => { notice = text; draw(); };

  function inventoryView({ items, perk, rev, history }) {
    const title = el(root, 'div', 'iv-line');
    el(title, 'h3', '', 'Raid vault');
    const tokens = el(title, 'div', 'iv-token');
    icon(tokens, 'token');
    el(tokens, 'strong', '', format(items.token) + ' tokens');
    el(root, 'small', '', 'Equip one relic for your next raid. Choose someone in People and select Trade raid loot to exchange these items.');
    exhibit=raidArt(game,root,{items,perk},null,art);
    const rack = el(root, 'div', 'iv-rack');
    for (const k of RELICS) {
      const active = k === perk;
      const box = el(rack, 'div', active ? 'iv-slot iv-equipped' : 'iv-slot');
      icon(box, k);
      const detail = el(box, 'div');
      el(detail, 'strong', '', LOOT[k].name + ' × ' + format(items[k]));
      el(detail, 'small', '', LOOT[k].bonus);
      if (items[k]) {
        const b = button(box, active ? 'Equipped' : 'Equip', () => send({ op: 'trade.equip', item: k, rev }), !active);
        b.disabled = active;
        b.setAttribute('aria-label', b.textContent + ' ' + LOOT[k].name);
      } else {
        const buy = button(box, 'Buy · ' + RELIC_COST, () => { quote = k; draw(); });
        buy.disabled = items.token < RELIC_COST;
        buy.setAttribute('aria-label', 'Buy ' + LOOT[k].name + ' for ' + RELIC_COST + ' tokens');
      }
    }
    if (quote) {
      const box = el(root, 'div', 'iv-note');
      el(box, 'strong', '', 'Spend ' + RELIC_COST + ' tokens on ' + LOOT[quote].name + '?');
      const controls = el(box, 'div', 'iv-actions');
      button(controls, 'Back', () => { quote = ''; draw(); });
      const item = quote;
      button(controls, 'Buy relic', () => send({ op: 'trade.buy', item, rev }), true);
    }
    el(root, 'small', '', 'Start with one relic. Win a raid for a relic and 2 tokens. Spend ' + RELIC_COST + ' tokens on a missing relic. Vault items are separate from your Bag.');
    if (history.length) {
      el(root, 'h3', '', 'Recent trades');
      for (const receipt of history) {
        const entry = el(root, 'div', 'iv-receipt');
        const line = el(entry, 'div', 'iv-line');
        el(line, 'strong', '', receipt.name);
        el(line, 'small', '', new Date(receipt.at).toLocaleString('en-SG', { dateStyle: 'short', timeStyle: 'short' }));
        el(entry, 'small', '', 'Sent · ' + summary(receipt.sent));
        el(entry, 'small', '', 'Received · ' + summary(receipt.received));
      }
    }
  }

  function editOffer(inventory, post) {
    const box = el(root, 'div', 'iv-rack');
    el(box, 'h3', '', 'Choose your offer');
    const fields = [];
    for (const k of LOOT_KEYS) {
      const max = inventory.items[k];
      if (!max) continue;
      const row = el(box, 'label', 'iv-slot');
      icon(row, k);
      const detail = el(row, 'div');
      el(detail, 'strong', '', LOOT[k].name);
      el(detail, 'small', '', format(max) + ' owned' + (inventory.perk === k ? ' · equipped' : ''));
      const input = el(row, 'input');
      Object.assign(input, { type: 'number', min: '0', max: String(max), step: '1', inputMode: 'numeric', value: String(editing[k]) });
      input.onfocus = () => input.select();
      input.oninput = () => { editing[k] = input.value === '' ? 0 : input.valueAsNumber; };
      fields.push(input);
    }
    el(box, 'small', '', 'Set a quantity to zero to remove that item. Updating clears both confirmations.');
    const actions = el(box, 'div', 'iv-actions');
    button(actions, 'Back', () => { editing = null; draw(); });
    button(actions, 'Update offer', () => {
      for (const input of fields) if (!input.reportValidity()) return;
      post('offer', { items: { ...editing } });
    }, true);
  }

  function tradeView(trade, vault) {
    // Bind every control to this exact proposal. A late click on a previous
    // revision cannot accept a different offer or a new invitation.
    const { id, rev, status, incoming, peer, confirmed, theyConfirmed } = trade;
    const post = (action, extra) => send({ op: 'trade.' + action, id, rev, ...extra });
    const heading = el(root, 'div', 'iv-line');
    el(heading, 'h3', '', 'Trade with ' + peer.name);
    const timer = el(heading, 'span', 'iv-tag');
    const count = () => {
      const secs = Math.max(0, Math.ceil((trade.expires - Date.now()) / 1000));
      timer.textContent = secs + 's left';
    };
    count();
    ticker = setInterval(count, 1000);
    if (status === 'pending') {
      el(root, 'p', '', incoming ? 'Accept to compare offers. Both players must confirm before anything moves.' : 'Waiting for ' + peer.name + ' to accept your invitation.');
      const controls = el(root, 'div', 'iv-actions');
      button(controls, incoming ? 'Decline' : 'Cancel invite', () => post('cancel'));
      if (incoming) button(controls, 'Accept', () => post('accept'), true);
      return;
    }
    if (editing) {
      editOffer(vault, post);
      offer(root, trade.theirOffer, 'You receive', theyConfirmed);
    } else {
      offer(root, trade.offer, 'You give', confirmed);
      offer(root, trade.theirOffer, 'You receive', theyConfirmed);
      exhibit=raidArt(game,root,vault,trade,art);
      const sending = hasOffer(trade.offer), receiving = hasOffer(trade.theirOffer);
      const gift = sending && !receiving;
      if (vault.perk && trade.offer[vault.perk] === vault.items[vault.perk] && !trade.theirOffer[vault.perk]) {
        el(root, 'small', 'iv-warning', 'Your equipped ' + LOOT[vault.perk].name + ' will be removed.');
      }
      const controls = el(root, 'div', 'iv-actions');
      if (confirmed) {
        el(root, 'p', '', 'Waiting for ' + peer.name + '. Changes clear both confirmations.');
        button(controls, 'Withdraw approval', () => post('offer', { items: trade.offer }));
      } else if (review) {
        el(controls, 'strong', 'iv-warning', gift ? 'You are sending a gift for nothing in return.' : 'This exchange is final once you both confirm.');
        button(controls, 'Back', () => { review = false; draw(); });
        button(controls, gift ? 'Confirm gift' : 'Confirm trade', () => post('confirm'), true);
      } else {
        button(controls, sending ? 'Edit offer' : 'Add items', () => { editing = { ...trade.offer }; setNotice(''); }, !sending && !receiving);
        if (sending || receiving) button(controls, 'Review', () => { review = true; setNotice(''); }, true);
      }
    }
    button(root, 'Cancel trade', () => post('cancel'));
  }

  function draw() {
    clearInterval(ticker);
    exhibit?.remove();exhibit=null;
    root.replaceChildren();
    if (notice) el(root, 'p', 'iv-note', notice).setAttribute('role', 'status');
    if (state.trade) tradeView(state.trade, state.inventory);
    else inventoryView(state.inventory);
  }

  return {
    update(data) {
      if (!data?.inventory) return;
      const prev = state?.trade, next = data.trade;
      if (state && prev?.id === next?.id && prev?.rev === next?.rev &&
          prev?.confirmed === next?.confirmed && prev?.theyConfirmed === next?.theyConfirmed &&
          state.inventory.rev === data.inventory.rev) return;
      const changed = next && prev?.id === next.id && next.rev !== prev.rev;
      const newReceipt = !next && prev && state.inventory.history[0]?.at !== data.inventory.history[0]?.at;
      notice = newReceipt ? 'Trade complete. Your receipt is below.' : prev && !next ? 'Trade ended. No items moved.'
        : changed && prev.status === 'open' ? 'Offers updated. Check both sides again.' : '';
      if (!next || prev?.id !== next.id || changed || state.inventory.rev !== data.inventory.rev) {
        editing = null;
        review = false;
        quote = '';
      }
      if (prev?.id!==next?.id||changed) art={};
      state = data;
      draw();
    },
    destroy() { clearInterval(ticker);exhibit?.remove(); root.remove(); },
  };
}
