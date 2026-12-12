// The Coin purse window (src/game/economy.js): what coins are for. Three tabs,
// every tappable thing a finger-sized <button>, laid out for a phone first:
//   Market       the Pasar malam: the day's goods, each a card with its price, how many are
//                left today and Buy buttons; the back lane and the collector's
//                piece (Thieving) below, locked until your level opens them.
//   Kampong      the landmark donations go to now (a progress bar and Give
//                buttons), the ones restored (each with its title to wear) and
//                the ones still ahead.
//   Services     the fortune teller (in the Enchant window) and the tinker,
//                who mends worn gadgets for coins.
//   Thieving     its coin perks now and next.
// Opened from the quick bar or search ("Coin purse"), the For you list, the
// Thieving skill guide and the Enchant window. Redraws on the 'economy' event.
// Does nothing without a DOM.
import { getItem } from '../data/items.js';
import { formatNumber } from '../core/utils.js';
import { itemIconSVG, skillIconSVG } from '../render/icons.js';
import { LANDMARKS } from '../data/economy.js';
import { perkText, thievingPerks } from '../game/economy.js';
import { openCustomPurchase } from './purchaseui.js';

const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
/** 1.5M, 2.25B, 12.4K: coin sums on a narrow screen. */
export const shortCoins = (n) => (n >= 1e12 ? `${+(n / 1e12).toFixed(2)}T` : n >= 1e9 ? `${+(n / 1e9).toFixed(2)}B` : n >= 1e6 ? `${+(n / 1e6).toFixed(2)}M`
  : n >= 1e4 ? `${+(n / 1e3).toFixed(1)}K` : formatNumber(Math.round(n)));
const TABS = [{ id: 'market', name: 'Market' }, { id: 'kampong', name: 'Kampong' }, { id: 'services', name: 'Services' }, { id: 'thief', name: 'Thieving' }];

function headHTML(game) {
  const e = game.economy;
  return `<div class="purse-head">${itemIconSVG('coins', 30)}<span><b>${shortCoins(e.coins())} coins</b>`
    + `<small>${Math.round(e.coins()).toLocaleString('en-GB')} in your pack and bank${e.spent ? ` · ${shortCoins(e.spent)} spent here so far` : ''}</small></span></div>`;
}

function goodHTML(game, s) {
  const most = game.economy.marketAvailable(s), can = most > 0;
  const status = !s.open ? `&#128274; Thieving ${s.need}` : s.left ? `${formatNumber(s.left)} of ${formatNumber(s.limit)} left today` : 'Sold out: new stock tomorrow';
  return `<div class="purse-good${s.open ? '' : ' locked'}${s.collector ? ' collector' : ''}">`
    + `<span class="purse-ic">${itemIconSVG(s.id, 34)}</span>`
    + `<span class="purse-txt"><b>${esc(getItem(s.id).name)}</b><small>${esc(s.note || '')}</small>`
    + `<small><b class="purse-price">${shortCoins(s.price)}</b> each · ${status}</small></span>`
    + `<span class="purse-btns buy-actions"><button type="button" class="wm-go" data-buy="${esc(s.id)}" data-n="1"${can ? '' : ' disabled'}>Buy</button>`
    + (s.limit > 1 && most > 1 && s.open ? `<button type="button" class="wm-go" data-buy="${esc(s.id)}" data-n="${most}">Buy ${shortCoins(most)}</button>` : '')
    + (s.limit > 1 ? `<button type="button" class="wm-go buy-custom" data-custom="${esc(s.id)}" data-price="${s.price}"${can ? '' : ' disabled'}>Custom</button>` : '')
    + '</span></div>';
}

function marketHTML(game) {
  const stock = game.economy.stock();
  const plain = stock.filter((s) => !s.lane), lane = stock.filter((s) => s.lane && !s.collector), piece = stock.filter((s) => s.collector);
  return '<div class="modal-hint">The night market by the river: its goods change every day, and each has a limit a day. Paid from your pack, then your bank.</div>'
    + `<div class="purse-sub">Today's stalls</div>${plain.map((s) => goodHTML(game, s)).join('')}`
    + `<div class="purse-sub">The back lane</div>${lane.map((s) => goodHTML(game, s)).join('')}`
    + `<div class="purse-sub">The collector's piece</div>${piece.map((s) => goodHTML(game, s)).join('')}`;
}

function kampongHTML(game) {
  const e = game.economy, next = e.nextLandmark();
  let html = '<div class="modal-hint">Give coins to restore the kampong\'s old landmarks, one after another. Each restored one earns you a title and a lasting perk.</div>';
  if (next) {
    const given = e.donated[next.id] || 0, left = next.cost - given, have = e.coins();
    const tenth = Math.ceil(next.cost / 10);
    html += `<div class="purse-landmark now"><b>${esc(next.name)}</b><small>${esc(next.region)} · ${esc(next.story)}</small>`
      + `<small>Earns the title "${esc(next.title)}"${perkText(next.perk) ? ` · ${esc(perkText(next.perk))}` : ''}</small>`
      + `<span class="purse-bar"><span style="width:${Math.min(100, Math.floor(given / next.cost * 100))}%"></span></span>`
      + `<small>${shortCoins(given)} of ${shortCoins(next.cost)} given · ${shortCoins(left)} to go</small>`
      + `<span class="purse-btns"><button type="button" class="wm-go" data-give="${tenth}"${have > 0 ? '' : ' disabled'}>Give ${shortCoins(Math.min(tenth, left))}</button>`
      + `<button type="button" class="wm-go" data-give="all"${have > 0 ? '' : ' disabled'}>${have >= left ? 'Restore it' : `Give all ${shortCoins(have)}`}</button></span></div>`;
  } else html += '<div class="purse-landmark now"><b>Every landmark stands restored.</b><small>The whole kampong thanks you.</small></div>';
  const done = e.restoredList();
  if (done.length) {
    html += `<div class="purse-sub">Restored (${done.length} of ${LANDMARKS.length})</div>`;
    html += done.map((l) => `<div class="home-row"><span><b>${esc(l.name)}</b><small>"${esc(l.title)}"${perkText(l.perk) ? ` · ${esc(perkText(l.perk))}` : ''}</small></span>`
      + (e.title === l.id ? '<button type="button" class="wm-go on" data-title="">Wearing</button>' : `<button type="button" class="wm-go" data-title="${esc(l.id)}">Wear title</button>`) + '</div>').join('');
  }
  const ahead = LANDMARKS.filter((l) => !e.restored(l.id) && l !== next);
  if (ahead.length) {
    html += '<div class="purse-sub">Still to come</div>' + ahead.map((l) => `<div class="home-row locked"><span><b>${esc(l.name)}</b>`
      + `<small>${shortCoins(l.cost)} coins · "${esc(l.title)}"${perkText(l.perk) ? ` · ${esc(perkText(l.perk))}` : ''}</small></span></div>`).join('');
  }
  return html;
}

function servicesHTML(game) {
  const e = game.economy, worn = e.worn();
  return '<div class="purse-landmark"><b>The fortune teller</b><small>In any Enchant window: reroll the three lines on offer for coins instead of a ward. Each reroll of the same piece costs half as much again that day.</small></div>'
    + '<div class="purse-sub">The tinker: mend your gadgets</div>'
    + (worn.length ? worn.map((w) => `<div class="purse-good"><span class="purse-ic">${itemIconSVG(w.id, 34)}</span>`
      + `<span class="purse-txt"><b>${esc(getItem(w.id).name)}</b><small>${formatNumber(w.left)} of ${formatNumber(w.uses)} uses left</small><small><b class="purse-price">${shortCoins(w.price)}</b> to mend</small></span>`
      + `<span class="purse-btns"><button type="button" class="wm-go" data-mend="${esc(w.id)}"${e.coins() >= w.price ? '' : ' disabled'}>Mend</button></span></div>`).join('')
      : '<div class="modal-hint">None of the gadgets in your pack is worn. (Tinkering makes gadgets; a repair kit in your pack mends one for free when it wears out.)</div>');
}

function thiefHTML(game) {
  const lvl = game.skills.level('thieving');
  return `<div class="purse-head">${skillIconSVG('thieving', 30)}<span><b>Thieving ${lvl}</b><small>The island's coin skill: cheeky kampong rascals do well for themselves.</small></span></div>`
    + thievingPerks(lvl).map((p) => `<div class="purse-landmark"><b>${esc(p.name)}</b><small>${esc(p.text)}</small>${p.next ? `<small>Next: ${esc(p.next)}</small>` : ''}</div>`).join('');
}

/** Open the Coin purse at a tab ('market', 'kampong' or 'thief'). */
export function openCoinPurse(ui, tab = 'market') {
  const game = ui.game;
  if (!game?.economy) return;
  let cur = TABS.some((t) => t.id === tab) ? tab : 'market';
  const render = (body) => {
    body.innerHTML = `<div class="sgx-chips home-tabs">${TABS.map((t) => `<button type="button" class="sgx-chip${t.id === cur ? ' on' : ''}" data-tab="${t.id}">${t.name}</button>`).join('')}</div>`
      + `<div class="home-body purse">${headHTML(game)}${cur === 'kampong' ? kampongHTML(game) : cur === 'services' ? servicesHTML(game) : cur === 'thief' ? thiefHTML(game) : marketHTML(game)}</div>`;
    body.onclick = (ev) => {
      const b = ev.target.closest?.('button');
      if (!b || ui.modal?.kind !== 'purse') return;
      const d = b.dataset, e = game.economy;
      if (d.tab) cur = d.tab;
      else if (d.custom) {
        ev.stopPropagation();
        const id = d.custom, price = Number(d.price);
        return openCustomPurchase(ui, b, {
          name: getItem(id).name, icon: id, price,
          available: () => e.marketLimit(id, price), buy: (n) => e.buy(id, n, price) === n,
        });
      }
      else if (d.buy) e.buy(d.buy, Number(d.n) || 1);
      else if (d.give) e.donate(d.give === 'all' ? Infinity : Number(d.give));
      else if (d.title !== undefined) e.setTitle(d.title || null);
      else if (d.mend) e.repairGadget(d.mend);
      else return;
      const sc = body.scrollTop; render(body); body.scrollTop = sc;
    };
  };
  ui.openModal('Coin purse', render);
  ui.modal.kind = 'purse';
}

/** Wire the window to the UI (once, from UI.init): ui.openCoinPurse, and redraws. */
export function installEconomyUI(ui) {
  if (typeof document === 'undefined' || ui._economyUI) return;
  ui._economyUI = true;
  ui.openCoinPurse = (tab) => openCoinPurse(ui, tab);
  ui.bus.on('economy', () => {
    if (ui.modal?.kind !== 'purse' || !ui.el?.modalBody) return;
    const b = ui.el.modalBody, sc = b.scrollTop; ui.modal.render(b); b.scrollTop = sc;
  });
}

/** The Thieving skill guide's coin box: its perks in brief and a way into the purse. */
export function thiefPurseHTML(game) {
  const lvl = game.skills.level('thieving');
  return `<div class="sgx-howto purse-guide"><span><b>The island's coin skill.</b> ${thievingPerks(lvl).map((p) => `<b>${esc(p.name)}</b>: ${esc(p.text)}`).join(' ')}</span>`
    + '<button type="button" class="wm-go" data-purse="thief">Coin purse</button></div>';
}

/** The Enchant window's coin reroll button (built by ui.js), or null where it can't help. */
export function coinRerollButton(ui, id, copy, redraw) {
  const g = ui.game, e = g.economy;
  if (!e || typeof document === 'undefined') return null;
  const cost = e.rerollPrice(id, copy);
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'gear-tab ench-coin';
  b.innerHTML = `Ask the fortune teller: reroll for ${shortCoins(cost)} coins`;
  b.disabled = e.coins() < cost;
  b.addEventListener('click', () => { e.rerollEnchant(id, copy); redraw(); });
  return b;
}
