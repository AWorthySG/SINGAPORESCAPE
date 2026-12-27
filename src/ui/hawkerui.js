// Marina Bay stall. Keep the controls in place while the queue runs so a
// game tick between touch-down and touch-up cannot move a Serve to a new guest.
import { previewXpRate } from '../game/playbalance.js';
import { makeCap } from '../game/autoprocess.js';
import { getItem } from '../data/items.js';
import { formatNumber as fmt, shortNumber } from '../core/utils.js';
import { itemIconSVG, lazyIcon, skillIconSVG } from '../render/icons.js';
import { townPortrait } from '../render/sprites.js';
import { ORDERS, SIGNATURE, SIGNATURE_IDS, STALL_RENT, VIP_LEVEL, SERVICE, REP_MAX } from '../data/hawkering.js';
import { plateViewer, servingBoard } from './serving.js';
import { TICK_MS } from '../config.js';
import { hawkerArt, itemSourceButtonHTML, mountItemSourcePanel } from './skillguideui.js';
import { recipeDetails } from './stationui.js';

const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const tabs = [['stall', 'Stall'], ['wok', 'Wok'], ['menu', 'Menu']];
const filters = [['all', 'All'], ['stock', 'In stock'], ['wok', 'Stall wok'], ['locked', 'Locked']];
const stars = (n) => '★'.repeat(Math.floor(n)) + (n % 1 ? '½' : '') + '☆'.repeat(5 - Math.ceil(n));
const name = (id) => getItem(id).name;
const seconds = (ticks) => (ticks * TICK_MS / 1000).toFixed(1) + 's';
const xp = (n) => shortNumber(Math.round(n));
const serveXP = (game, id, qty) => previewXpRate(game, 'hawkering',
  game.skills.xpAtLevel('hawkering', game.hawker.xpFor(id, qty), 'resource'));
const here = (game) => !!game.hawker.obj && game._isReached(game.hawker.obj, true);
const ready = (game, r, n = 1) => game.hawker.level >= r.level && r.inputs.every(([id, qty]) => game.inventory.has(id, qty * n));
const visiting = '<button type="button" class="wm-go" data-visit="1">Go to stall</button>';
const toWok = '<button type="button" class="wm-go" data-tab="wok">Choose a recipe</button>';
const text = (el, value) => { if (el.textContent !== value) el.textContent = value; };

// Keep the waiting time and tip live even when a player is inspecting the
// ticket. The order itself belongs to this customer, never to a queue index.
function ticket(c, game) {
  const h = game.hawker, portrait = townPortrait(c.npcId);
  const node = document.createElement('article');
  node.className = 'hwk-cust' + (c.vip ? ' vip' : '');
  node.innerHTML = `<div class="hwk-guest">${portrait ? `<img class="hwk-face" src="${esc(portrait.src)}" alt="">` : skillIconSVG('hawkering', 32)}
      <b>${esc(c.name)}</b>${c.vip ? '<strong>VIP</strong>' : ''}<span data-wait></span></div>
    <span class="hwk-pat"><span></span></span>
    <div class="hwk-order">${itemIconSVG(c.order, 62)}<span class="hwk-txt">
      <b>${fmt(c.qty)} × ${itemSourceButtonHTML(c.order, name(c.order))}</b>
      <small data-cost></small><small data-have></small>
    </span></div>
    ${c.line ? `<q>${esc(c.line)}</q>` : ''}
    <button class="wm-go" type="button" data-serve></button>`;
  if (portrait?.filter) node.querySelector('.hwk-face').style.filter = portrait.filter;
  const bar = node.querySelector('.hwk-pat span'), wait = node.querySelector('[data-wait]');
  const cost = node.querySelector('[data-cost]'), stock = node.querySelector('[data-have]');
  const btn = node.querySelector('[data-serve]');
  btn.onclick = () => {
    const index = h.queue.indexOf(c);
    if (index >= 0 && here(game)) h.serve(index);
  };
  return { node, update(index, cooldown) {
    const left = Math.max(0, c.patience / c.max), price = h.price(c.order, c.qty), have = h.have(c.order);
    bar.style.width = Math.round(100 * left) + '%';
    bar.classList.toggle('low', left < .3);
    wait.classList.toggle('hwk-short', left < .3);
    text(wait, `${seconds(c.patience)} left`);
    text(cost, `${fmt(price)} coins + ${fmt(h.tip(price, c))} tip · ${xp(serveXP(game, c.order, c.qty))} XP`);
    text(stock, `${fmt(have)} in stock`);
    stock.classList.toggle('hwk-short', have < c.qty);
    btn.dataset.serve = String(index);
    btn.disabled = have < c.qty || cooldown > 0;
    const label = have < c.qty ? 'Out of stock' : cooldown ? `Ready in ${seconds(cooldown)}` : 'Serve';
    text(btn, label);
    btn.setAttribute('aria-label', `${label} · ${c.name} · ${c.qty} × ${name(c.order)}`);
  } };
}

function mountCounter(panel, game) {
  const h = game.hawker;
  panel.innerHTML = `<div class="hwk-sign"><img alt="">
      <div><b data-town></b><span data-rep class="hwk-stars"></span><small data-pace></small></div>
    </div>
    <div class="hwk-controls"></div>
    <div class="hwk-bill"></div>
    <div class="hwk-line" data-waiting></div><div class="hwk-queue"></div>
    <div class="hwk-empty"></div>`;
  const controls = panel.querySelector('.hwk-controls'), bill = panel.querySelector('.hwk-bill');
  const waiting = panel.querySelector('[data-waiting]'), queue = panel.querySelector('.hwk-queue');
  const empty = panel.querySelector('.hwk-empty'), tickets = new Map();
  const board=servingBoard(game,waiting);
  let lastControls, lastBill, lastEmpty, lastCounter;
  return () => {
    const open = h.isOpen(), near = here(game), svc = h.service();
    const coins = game.inventory.count('coins'), auto = game.autoGather;
    if (lastCounter !== h.obj) {
      lastCounter = h.obj;
      panel.querySelector('.hwk-sign img').src = hawkerArt(game);
      text(panel.querySelector('[data-town]'), h.location);
    }
    text(panel.querySelector('[data-rep]'), `${stars(h.stars())} · ${fmt(Math.round(h.rep))}/${REP_MAX} reputation`);
    text(panel.querySelector('[data-pace]'), `Level ${fmt(h.level)} · ${svc.counters} counters · ${seconds(svc.ticks)} per order`);
    const actions = !near ? visiting
      : !h.rented ? `<button type="button" class="wm-go home-buy" data-rent="1"${coins < STALL_RENT ? ' disabled' : ''}>Rent once · ${fmt(STALL_RENT)} coins</button>`
      : `<button type="button" class="${open ? 'hwk-pill' : 'wm-go'}" data-${open ? 'close' : 'open'}="1"${cooking(game) ? ' disabled' : ''}>${open ? 'Close up' : cooking(game) ? 'Cooking…' : 'Open stall'}</button>
        <button type="button" class="hwk-pill" data-auto="1" aria-pressed="${!!auto}">Auto-serve · ${auto ? 'On' : 'Off'}</button>
        <small>Auto-serve uses Auto Gather. It sells dishes from your bag and bank.</small>`;
    if (lastControls !== actions) controls.innerHTML = lastControls = actions;
    const day = h.today;
    const totals = h.rented ? `<span><b>${fmt(day.served)}</b> Served</span><span><b>${fmt(day.coins)}</b> Coins</span>
      <span><b>${fmt(day.tips)}</b> Tips</span><span><b>${fmt(h.streak)}</b> Streak</span>
      <small>This session · Tips included in coins · ${fmt(day.walked)} left · Best streak ${fmt(h.bestStreak)}</small>` : '';
    if (lastBill !== totals) bill.innerHTML = lastBill = totals;

    const customers = open && near && game.tickCount - h.lastTick <= 2 ? h.queue : [];
    for (const [c, ticket] of tickets) if (!customers.includes(c)) {
      ticket.node.remove();
      tickets.delete(c);
    }
    const cooldown = Math.max(0, Math.ceil(h.serveReady - h.t));
    board?.(customers,cooldown);
    customers.forEach((c, i) => {
      if (!tickets.has(c)) {
        const card = ticket(c, game);
        tickets.set(c, card);
        queue.append(card.node);
      }
      tickets.get(c).update(i, cooldown);
    });
    text(waiting, customers.length ? `Orders · ${customers.length}/${svc.counters} waiting` : '');
    let hint = '';
    if (!near) hint = 'Visit your counter to cook and serve. You can browse the menu and plan recipes here.';
    else if (!h.rented) hint = `<b>Start your own stall</b>Serve dishes from your bag or bank for coins and Hawkering XP. Quick service earns bigger tips.
      <strong>${fmt(coins)} coins in your bag${coins < STALL_RENT ? ` · Need ${fmt(STALL_RENT - coins)} more` : ''}</strong>`;
    else if (!customers.length) {
      const ready = h.menu().length;
      hint = !ready ? `<b>Stock your counter</b>Cook at the wok or bring a dish from the menu. Customers order what you have in your bag and bank.${toWok}`
        : `<b>${open ? 'Customers are on their way…' : 'Ready for service'}</b>${fmt(ready)} menu ${ready === 1 ? 'item' : 'items'} in stock. ${open ? '' : 'Open the stall to start taking orders.'}`;
    }
    if (lastEmpty !== hint) empty.innerHTML = lastEmpty = hint;
  };
}

// Planning ingredients is free. Only the explicit Cook button sends a batch
// to the same station action used by the full recipe and pinning tools.
function mountWok(panel, game, view) {
  const h = game.hawker;
  panel.innerHTML = `<div class="hwk-picker">
      <button type="button" class="hwk-pill" data-step="-1" aria-label="Previous recipe">‹</button>
      <select aria-label="Signature dish">${SIGNATURE.map(r => `<option value="${r.result}">${esc(name(r.result))}</option>`).join('')}</select>
      <button type="button" class="hwk-pill" data-step="1" aria-label="Next recipe">›</button>
    </div>
    <div class="hwk-card hwk-plan"><div class="hwk-order"></div>
      <div class="hwk-controls" role="group" aria-label="Number of batches">
        ${[1, 5, 10, 'Max'].map(n => `<button type="button" class="hwk-pill" data-batches="${n}">${n}</button>`).join('')}
      </div>
      <div class="hwk-line" data-total></div>
      <small>In bag / needed · Tap an ingredient to find it.</small>
      <div class="hwk-inputs"></div>
      <div class="hwk-controls" data-make></div>
      <div role="status" data-receipt></div>
    </div>
    <button type="button" class="hwk-pill" data-tools="1">Custom batches, cook all &amp; pin recipes</button>`;
  const select = panel.querySelector('select'), detail = panel.querySelector('.hwk-order');
  const inputs = panel.querySelector('.hwk-inputs'), actions = panel.querySelector('[data-make]');
  const tools = panel.querySelector('[data-tools]');
  const plate=plateViewer(game,detail);
  select.onchange = () => { view.dish = select.value; update(); };
  let last;
  const update = () => {
    const r = SIGNATURE.find(r => r.result === view.dish);
    const d = recipeDetails(game, 'hawkering', 'recipe', r);
    SIGNATURE.forEach((recipe, i) => {
      const badge = ready(game, recipe) ? '✓ ' : recipe.level > h.level ? `Lv ${fmt(recipe.level)} · ` : '';
      text(select.options[i], badge + name(recipe.result));
    });
    const n = view.batches === 'Max' ? Math.max(1, Math.min(makeCap({}), d.batches)) : Number(view.batches);
    const count = n * d.yield, near = here(game), busy = cooking(game);
    const key = [d.result, view.batches, h.level, near, h.rented, h.isOpen(), h.have(d.result), busy,
      h.price(d.result), xp(previewXpRate(game, 'hawkering', d.xp * n)),
      ...d.inputs.flatMap(i => [i.available, game.bank.count(i.id)])].join('/');
    if (key === last) return;
    last = key;
    select.value = d.result;
    plate?.(d.result);
    for (const b of panel.querySelectorAll('[data-batches]')) b.setAttribute('aria-pressed', String(b.dataset.batches === view.batches));
    detail.innerHTML = `${itemIconSVG(d.result, 86)}<div><b>${esc(d.label)}</b>
        <small>Level ${fmt(d.requiredLevel)} · ${d.yield} per batch</small>
        <small>${fmt(h.have(d.result))} in stock · ${fmt(h.price(d.result))} coins each + tip</small></div>`;
    text(panel.querySelector('[data-total]'), view.batches === 'Max' && !d.batches
      ? 'No batches available · Ingredients for 1 batch'
      : `${fmt(n)} ${n === 1 ? 'batch' : 'batches'} · ${fmt(count)} ${count === 1 ? 'portion' : 'portions'} · ≈ ${xp(previewXpRate(game, 'hawkering', d.xp * n))} XP`);
    inputs.innerHTML = d.inputs.map(({ id, qty, available }) => {
      const need = n * qty, bank = game.bank.count(id);
      return `<button type="button" data-item-source="${id}" class="${available < need ? 'hwk-short' : ''}">
        ${itemIconSVG(id, 36)}<span>${esc(name(id))}<small>${fmt(available)} / ${fmt(need)}${available < need && bank ? ` · ${fmt(bank)} banked` : ''}</small></span></button>`;
    }).join('');
    const block = busy ? 'Cooking…' : d.level < d.requiredLevel ? `Needs level ${fmt(d.requiredLevel)}`
      : d.batches < n ? 'Missing ingredients' : '';
    actions.innerHTML = near
      ? `${h.isOpen() ? '<small>Cooking pauses service. Reopen the stall when your dish is ready.</small>' : ''}
        <button class="wm-go" type="button" data-cook="${n}"${block ? ' disabled' : ''}>${block || `Cook ${fmt(count)} ${count === 1 ? 'portion' : 'portions'}`}</button>
        ${!busy && h.rented && !h.isOpen() && h.menu().length ? '<button class="hwk-pill" type="button" data-open="1">Open stall</button>' : ''}`
      : visiting;
    tools.hidden = !near;
    tools.disabled = busy;
  };
  return update;
}

function cooking(game) {
  const a = game.player.action;
  return a?.type === 'recipe' && a.skill === 'hawkering';
}

function mountMenu(panel, game, view) {
  const h = game.hawker;
  panel.innerHTML = `<input type="search" placeholder="Search dishes…" aria-label="Search dishes" value="${esc(view.search)}">
    <div class="hwk-controls" role="group" aria-label="Filter dishes">
      ${filters.map(([id, label]) => `<button type="button" class="hwk-pill" data-dishes="${id}">${label}</button>`).join('')}
    </div>
    <div class="hwk-line" role="status"></div>
    <details><summary>Service &amp; tips</summary><p></p></details>
    <div class="hwk-dishes"></div>`;
  const input = panel.querySelector('input'), list = panel.querySelector('.hwk-dishes');
  const rows = ORDERS.map(o => {
    const node = document.createElement('article');
    node.className = 'hwk-card hwk-dish';
    node.innerHTML = `${lazyIcon(itemIconSVG(o.id, 70))}<div>
      ${itemSourceButtonHTML(o.id, name(o.id))}<small data-info></small><small data-xp></small></div>
      ${SIGNATURE_IDS.has(o.id) ? `<button type="button" class="hwk-pill" data-recipe="${o.id}">View recipe</button>` : ''}`;
    if(game.camera?.view3d?.portrait){
      const art=document.createElement('button');
      art.type='button';
      art.className='hawker-look';
      art.textContent='View in 3D';
      art.setAttribute('aria-label','View '+name(o.id)+' in 3D');
      art.setAttribute('aria-expanded','false');
      node.append(art);
      const toggle=plateViewer(game,art);
      art.onclick=e=>{
        e.stopPropagation();
        const active=!!toggle?.(o.id,true);
        art.textContent=active?'Close 3D':'View in 3D';
        art.setAttribute('aria-expanded',String(active));
      };
    }
    list.append(node);
    return { node, o, label: name(o.id).toLowerCase(), info: node.querySelector('[data-info]'), rate: node.querySelector('[data-xp]') };
  });
  input.oninput = () => { view.search = input.value; update(); };
  let last;
  const update = () => {
    const lvl = h.level, perMinute = h.autoDishesPerTick() * (60000 / TICK_MS);
    const stock = ORDERS.map(o => h.have(o.id));
    const key = [view.filter, view.search, lvl, h.rep, perMinute, serveXP(game, ORDERS[0].id), ...stock].join('/');
    if (key === last) return;
    last = key;
    const filter = view.filter, query = view.search.toLowerCase().trim();
    for (const b of panel.querySelectorAll('[data-dishes]')) b.setAttribute('aria-pressed', String(b.dataset.dishes === filter));
    let shown = 0;
    rows.forEach(({ node, o, label, info, rate }, i) => {
      const locked = o.level > lvl, have = stock[i];
      node.hidden = !label.includes(query) || (filter === 'stock' && (locked || !have))
        || (filter === 'locked' && !locked) || (filter === 'wok' && !SIGNATURE_IDS.has(o.id));
      if (node.hidden) return;
      shown++;
      const each = serveXP(game, o.id);
      node.classList.toggle('stocked', !locked && have > 0);
      text(info, `${locked ? '' : `Lv ${fmt(o.level)} · `}${fmt(h.price(o.id))} coins + tip · ${fmt(have)} in stock`);
      text(rate, locked ? `Needs level ${fmt(o.level)}` : `${xp(each)} XP each · ≈ ${xp(each * perMinute)} XP/min on auto`);
    });
    text(panel.querySelector('.hwk-line'), shown ? `${shown} of ${rows.length} dishes · Tap a name for sources`
      : filter === 'stock' && !query ? 'Nothing to serve yet. Cook a dish at the wok.' : 'No matches. Change your search or filter.');
    const next = SERVICE.find(s => s.level > lvl);
    text(panel.querySelector('details p'), `Customers usually choose your highest-level dish in stock. Serve quickly to build a streak and increase tips. VIPs arrive from level ${fmt(VIP_LEVEL)}. `
      + (next ? `At level ${fmt(next.level)} you get ${next.counters} counters and a base service time of ${seconds(next.ticks)}. ` : '')
      + 'XP/min estimates include active bonuses, Quick hands and VIP orders where unlocked, assuming a steady queue for one stocked dish.');
  };
  return update;
}

/** Open from the counter or preview a tab from the skill guide. */
export function openHawker(ui, tab = 'stall', back, restore) {
  const game = ui.game, h = game.hawker;
  const first = SIGNATURE.find(r => ready(game, r));
  const view = restore || { tab, dish: (first || SIGNATURE[0]).result, batches: '1', filter: 'all', search: '' };
  const render = (body) => {
    const root = document.createElement('div');
    root.className = 'hwk-window';
    root.innerHTML = `<nav class="sgx-chips home-tabs" aria-label="Hawker stall">
        ${tabs.map(([id, label]) => `<button type="button" class="sgx-chip" data-tab="${id}">${label}</button>`).join('')}
      </nav><div class="home-body hwk-body"></div>`;
    body.replaceChildren(root);
    const panel = root.querySelector('.hwk-body'), nav = root.querySelector('nav');
    let update;
    const sync = () => {
      if (ui.modal?.kind !== 'hawker' || !body.contains(root)) return;
      text(nav.firstElementChild, h.isOpen() && h.queue.length ? `Stall (${h.queue.length})` : 'Stall');
      update();
    };
    const page = (id, focus) => {
      view.tab = id;
      for (const b of nav.children) {
        const on = b.dataset.tab === id;
        b.classList.toggle('on', on);
        b.setAttribute('aria-pressed', String(on));
        if (on && focus) b.focus({ preventScroll: true });
      }
      update = (id === 'wok' ? mountWok : id === 'menu' ? mountMenu : mountCounter)(panel, game, view);
      update();
      body.scrollTop = 0;
    };
    page(view.tab);
    root.onclick = (ev) => {
      const b = ev.target.closest?.('button');
      if (!b || b.disabled || ui.modal?.kind !== 'hawker') return;
      const d = b.dataset;
      if (d.itemSource) {
        mountItemSourcePanel(ui, body, d.itemSource, { backLabel: 'Hawker stall', trigger: b, onBack: sync });
        return;
      }
      if (d.tab) return page(d.tab, true);
      if (d.recipe) { view.dish = d.recipe; return page('wok', true); }
      if (d.dishes) view.filter = d.dishes;
      else if (d.step) {
        const i = SIGNATURE.findIndex(r => r.result === view.dish);
        view.dish = SIGNATURE[(i + Number(d.step) + SIGNATURE.length) % SIGNATURE.length].result;
      } else if (d.batches) view.batches = d.batches;
      else if (d.visit && h.obj) {
        // Arrive at the chosen recipe without silently opening service.
        const obj = h.obj, resume = () => openHawker(ui, view.tab, null, view);
        game.goToObject(obj, () => game.beginAction({ type: 'resume-recipe', target: obj, resume }, obj, true));
        return;
      } else if (here(game)) {
        if (d.rent) h.rent();
        else if (d.open && !cooking(game)) { h.open(); return page('stall', true); }
        else if (d.close && h.isOpen()) game.player.clearAction();
        else if (d.auto) game.toggleAutoGather(!game.autoGather);
        else if (d.tools) { ui.openRecipeMenu('hawkering', h.obj); return; }
        else if (d.cook && !cooking(game)) {
          const r = SIGNATURE.find(r => r.result === view.dish);
          const n = Number(d.cook);
          if (ready(game, r, n)) {
            panel.querySelector('[data-receipt]').textContent = '';
            game.startRecipe('hawkering', r, h.obj, n);
          }
        }
      }
      sync();
    };
    // The shared tick hook keeps bag, bank and cooldowns current without
    // replacing the modal or stealing focus from search and quantity controls.
    ui.modal.syncLifeAuto = sync;
    ui.modal.resume = sync;
    ui.modal.hawkerReceipt = (id, qty) => {
      const receipt = panel.querySelector('[data-receipt]');
      if (receipt) text(receipt, `Last batch · Cooked ${fmt(qty)} × ${name(id)}`);
    };
  };
  ui.openModal('Your hawker stall', render, { back, backLabel: 'Hawkering guide' });
  ui.modal.kind = 'hawker';
}

export function installHawkerUI(ui) {
  if (typeof document === 'undefined' || ui._hawkerUI) return;
  ui._hawkerUI = true;
  ui.bus.on('hawkeropen', (tab, back) => openHawker(ui, tab, back));
  ui.bus.on('skill-yield', ({ skill, id, qty }) => {
    if (skill === 'hawkering') ui.modal?.hawkerReceipt?.(id, qty);
  });
}
