// One confirmation for an exact order. Each seller owns its prices, funds,
// stock and unlock rules. Reward shops sell whole bundles.
import { getItem } from '../data/items.js';
import { itemIconSVG } from '../render/icons.js';

const format = new Intl.NumberFormat('en-GB').format;
const positive = (n) => Number.isSafeInteger(n) && n > 0;

export function purchaseQuote(offer, value) {
  const { bundle = 1 } = offer;
  const price = typeof offer.price === 'function' ? offer.price() : offer.price;
  const available = offer.available();
  const limit = positive(price) && positive(bundle) && available > 0
    ? Math.min(Math.floor(available), Math.floor(Number.MAX_SAFE_INTEGER / Math.max(price, bundle))) : 0;
  const count = /^[0-9]+$/.test(value) ? Number(value) : 0;
  const cost = count * price, units = count * bundle;
  const valid = positive(count) && positive(cost) && positive(units);
  return { price, limit, count, units, cost, valid, ok: valid && count <= limit };
}

/** Preview the whole order and re-check it against the live seller on submit.
 *  A vendor can run out of stock or change price while the player types. */
export function openCustomPurchase(ui, trigger, offer) {
  const { name, icon, currency = 'coins', bundle = 1 } = offer;
  const parent = ui.modal, restore = ui.rememberModal(trigger);
  const back = () => {
    restore();
    // The shared body was detached during the transaction, so its usual
    // inventory listeners couldn't update balances or availability.
    if (ui.modal !== parent) return;
    const body = ui.el.modalBody, scroll = body.scrollTop;
    parent.render(body);
    body.scrollTop = scroll;
    // Grids and specialist stalls rebuild the original trigger on refresh.
    const id = trigger?.dataset?.custom;
    if (id && !trigger.isConnected) {
      const replacement = [...body.querySelectorAll('[data-custom]')].find((b) => b.dataset.custom === id);
      (replacement && !replacement.disabled ? replacement : ui.el.modalWindow)?.focus({ preventScroll: true });
    }
  };
  const noun = bundle > 1 ? 'bundles' : 'items';
  const form = document.createElement('form');
  form.className = 'purchase-form';
  form.innerHTML = '<div class="purchase-product">' + (icon ? itemIconSVG(icon, 48) : '')
    + '<div><strong></strong><small></small></div></div>'
    + '<label for="purchase-count">' + (bundle > 1 ? 'Number of bundles' : 'Quantity') + '</label>'
    + '<div class="purchase-field"><input id="purchase-count" type="text" inputmode="numeric" autocomplete="off" enterkeyhint="done" aria-describedby="purchase-summary" placeholder="Enter amount">'
    + '<button type="button" class="wm-go purchase-max">Max</button></div>'
    + '<div id="purchase-summary" role="status"><span></span><strong></strong></div>'
    + '<div class="purchase-buttons"><button type="button" class="wm-go purchase-cancel">Cancel</button>'
    + '<button type="submit" class="wm-go purchase-buy">Buy</button></div>';
  form.querySelector('.purchase-product strong').textContent = name;
  const each = form.querySelector('.purchase-product small');
  const input = form.querySelector('input'), max = form.querySelector('.purchase-max');
  const submit = form.querySelector('.purchase-buy');
  const summary = form.querySelector('#purchase-summary');
  const info = summary.querySelector('span'), total = summary.querySelector('strong');
  let shown, done = false;
  function update() {
    shown = purchaseQuote(offer, input.value.trim());
    const { limit, valid, ok, price, units, cost } = shown;
    max.disabled = limit === 0;
    each.textContent = (bundle > 1 ? `${format(bundle)} per bundle · ` : '')
      + `${format(price)} ${currency} ${bundle > 1 ? 'per bundle' : 'each'}`;
    const invalid = !ok && (input.value !== '' || limit === 0);
    input.setAttribute('aria-invalid', String(invalid));
    summary.classList.toggle('short', invalid);
    info.textContent = !limit ? 'None available to buy right now.'
      : !valid && input.value ? 'Enter a positive whole number.'
        : `Maximum of ${format(limit)} ${limit === 1 ? noun.slice(0, -1) : noun}`;
    total.textContent = valid ? `${format(units)} × ${name} · ${format(cost)} ${currency}` : '';
    submit.disabled = !ok;
    submit.textContent = ok ? `Buy ${format(units)}` : 'Buy';
  }
  input.oninput = update;
  max.onclick = () => {
    input.value = String(purchaseQuote(offer, '').limit || '');
    update();
    input.focus();
    input.select();
  };
  // Some sellers delegate clicks to the shared modal body.
  form.onclick = (event) => event.stopPropagation();
  form.querySelector('.purchase-cancel').onclick = back;
  form.onkeydown = (event) => {
    if (event.key !== 'Escape' || event.isComposing) return;
    event.stopPropagation();
    event.preventDefault();
    back();
  };
  form.onsubmit = (event) => {
    event.preventDefault();
    if (done || ui.modal !== modal) return;
    const previous = shown;
    update();
    if (!shown.ok) { input.focus(); return; }
    if (shown.price !== previous.price || shown.count !== previous.count) {
      info.textContent = 'Order changed. Review the new total before buying.';
      return;
    }
    done = true;
    submit.disabled = true;
    offer.buy(shown.count);
    if (ui.modal === modal) back();
  };
  update();
  ui.openModal('Buy custom amount', (body) => body.replaceChildren(form), { back, backLabel: parent.title });
  const modal = ui.modal;
  modal.kind = 'custom-purchase';
  input.focus();
}

// Point and token shops have item grids. Preserve one-tap purchases by
// default and make the alternate mode explicit above the grid.
export function rewardQuantity(body, mode) {
  const controls = document.createElement('div');
  controls.className = 'trade-amounts reward-quantity';
  controls.innerHTML = '<b>Buy quantity</b><div class="trade-chips" role="group" aria-label="Buy quantity">'
    + '<button type="button" aria-pressed="true">1 bundle</button><button type="button" aria-pressed="false">Custom</button></div>'
    + '<small hidden>Choose a reward to enter the amount.</small>';
  const [one, custom] = controls.querySelectorAll('button');
  const help = controls.querySelector('small');
  const set = (on) => {
    mode.custom = on;
    one.setAttribute('aria-pressed', String(!on));
    custom.setAttribute('aria-pressed', String(on));
    help.hidden = !on;
  };
  set(mode.custom);
  one.onclick = () => set(false);
  custom.onclick = () => set(true);
  body.appendChild(controls);
  return (ui, cell, r, currency, funds, buy) => {
    const name = getItem(r.id).name;
    const open = () => openCustomPurchase(ui, cell, {
      name, icon: r.id, price: r.cost, currency, bundle: r.qty, buy,
      available: () => Math.min(Math.floor(funds() / r.cost),
        Math.floor((Number.MAX_SAFE_INTEGER - ui.game.inventory.count(r.id)) / r.qty)),
    });
    cell.dataset.custom = r.id;
    cell.tabIndex = 0;
    cell.setAttribute('role', 'button');
    cell.setAttribute('aria-label', `${format(r.qty)} × ${name} for ${format(r.cost)} ${currency}`);
    cell.addEventListener('keydown', (e) => {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      e.preventDefault();
      if (!e.repeat) cell.click();
    });
    cell.addEventListener('click', () => mode.custom ? open() : buy(1));
  };
}
