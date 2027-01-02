// The encyclopedia sections of the Codex window, beside Monsters and the
// Compendium (codexui.js owns the window and its switch):
//
//  - Items: every item, searchable, found ones in colour and the rest as
//    silhouettes. An item's page is the skill guide's Resources page (who
//    drops it, which nodes give it, what makes it and what it makes) with a
//    Go button to the nearest source on top.
//  - Places: every region, with what lives there and a small map.
//  - For you: what to train, hunt and wear next at your levels.
//  - Search: one box over everything (typos forgiven), a shop's page, your
//    recent pages, and your discoveries with their rewards.
//
// Every page is one HTML string in a fresh wrapper with a single click
// listener, like the Compendium, so the builders run in the tests without a
// DOM. Taps on [data-ency] links anywhere in the game land in openEntry (links.js).
import { ITEMS, getItem } from '../data/items.js';
import { getNpc } from '../data/npcs.js';
import { formatNumber } from '../core/utils.js';
import { itemIconSVG, tabIconSVG } from '../render/icons.js';
import { CODEX_IDS } from '../game/codex.js';
import {
  itemShelves, searchItems, itemKind, shopsFor, nearestSource, searchAll,
} from '../game/encyclopedia.js';
import { discoveryCategories, discoveryTotals, claimDiscovery, obtainableItems } from '../game/discovery.js';
import { handleItemSourceAction, itemPageHTML, openSkillGuide } from './skillguideui.js';
import { codexSwitchHTML } from './compendiumui.js';
import { openCodex, openCompendium } from './codexui.js';
import { regionPageHTML, regionListHTML, showLandmarkArt } from './regionui.js';
import { forYouHTML } from './foryouui.js';
import { giverPosition } from '../game/regioninfo.js';
import { visitDistrictGiver } from './journeyui.js';
import { searchHTML, searchResultsHTML, noteRecent, shopPageHTML } from './searchui.js';
import { correctQuery } from '../game/lookup.js';
import { isTackleBox } from '../game/equipment.js';
import { STAT_LABELS, baseAttackSeconds, meetsReq, compareGear, deltaText, gearStatValue, weaponStyle } from '../game/gear.js';
import { baseGearGame } from '../game/gearscore.js';
import { gearMarker } from '../game/gearmark.js';
import { gearMarkIcon } from './gearmarkui.js';
import { glyphTipHTML } from './enchantui.js';
import { glyphEffectHTML, glyphUsageHTML } from './glyphguide.js';
import { displayGearTier, gearCompareButtonHTML, gearLevelText, openGearComparison } from './gearcompareui.js';
import { modalReturnTask } from './taskreturn.js';
import { menuItemModel } from './itemModel.js';
import { watchListArt } from './slotgrid.js';

export const ITEM_PAGE = 40;
export const ENCY_VIEWS = ['items', 'places', 'foryou', 'search'];

const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const pctOf = (a, b) => (b ? Math.floor((a / b) * 100) : 0);

/** The encyclopedia's remembered state (on the UI between openings). */
export function encyState(ui) {
  return ui._ency || (ui._ency = {
    items: { search: '', cat: 'all', disc: 'all', shown: ITEM_PAGE, id: null },
    places: { id: null },
    foryou: {},
    search: { query: '', shop: null },
  });
}

/** A progress bar like the Codex's: "Found 12 / 593 · 2%". */
export function barHTML(seen, total, label = 'Found ') {
  return `<div class="cx-prog"><span class="cx-prog-label">${label ? `<span class="cx-prog-what">${label}</span>` : ''}<b>${formatNumber(seen)} / ${formatNumber(total)}</b> · ${pctOf(seen, total)}%</span>` +
    `<span class="cx-bar"><i style="width:${pctOf(seen, total)}%"></i></span></div>`;
}

/** An item's icon, a dark silhouette until it is found. */
const itemIcon = (id, size, seen) => (seen ? itemIconSVG(id, size) : `<span class="ency-sil">${itemIconSVG(id, size)}</span>`);

// ---------------- Items ----------------

/** One row of the item list. An unfound item's name shows only when you are
 *  searching for it by name (you already know it). */
export function itemRowHTML(game, id, named = false, deferArt = false, totals = null) {
  const it = getItem(id), seen = !!game?.discovery?.items.has(id);
  const held = totals ? totals.get(id) || 0 : (game?.inventory?.count?.(id) || 0) + (game?.bank?.count?.(id) || 0);
  // An effect can give away an undiscovered glyph just as its name can.
  const effect = seen || named ? glyphEffectHTML(id) : '';
  const details = [!effect && esc(itemKind(id)), held && `you have ${formatNumber(held)}`].filter(Boolean).join(' · ');
  const art = deferArt ? '<span class="ency-row-art" data-row-art aria-hidden="true"></span>' : itemIcon(id, 36, seen);
  return `<button type="button" class="cx-row ency-row${seen ? '' : ' unseen'}" data-item="${esc(id)}">${art}` +
    `<span class="cx-row-main"><span class="cx-row-top"><b>${seen || named ? esc(it.name) : '???'}</b></span>` +
    effect + (details ? `<span class="cx-row-sub">${details}</span>` : '') + '</span>' +
    `<span class="cx-kc">${seen ? (it.value ? `${formatNumber(it.value)} gp` : '') : 'Not found'}</span></button>`;
}

function itemMatches(game, st) {
  let ids = searchItems(game, st), fixed = null;
  // A typo finds nothing by name: read it as the nearest word the game knows.
  if (!ids.length && String(st.search || '').trim()) {
    fixed = correctQuery(game, st.search);
    if (fixed) ids = searchItems(game, { ...st, search: fixed });
  }
  return { ids, fixed, named: !!String(st.search || '').trim() };
}

const itemCount = (n, fixed) => `${formatNumber(n)} item${n === 1 ? '' : 's'}${fixed && n ? ` for <b>${esc(fixed)}</b>` : ''}`;
const itemMore = (left) => `Show ${Math.min(ITEM_PAGE, left)} more (${formatNumber(left)} left)`;
// Returning to a scrolled list can restore hundreds of rows. Count each bag
// and bank stack once for that draw, including every quality of the item.
function itemRows(game, ids, named, deferArt) {
  let totals = null;
  if (ids.length > 1 && game?.inventory?.slots && game?.bank?.items) {
    totals = new Map();
    for (const stacks of [game.inventory.slots, game.bank.items]) {
      for (const s of stacks) if (s) totals.set(s.id, (totals.get(s.id) || 0) + s.qty);
    }
  }
  return ids.map(id => itemRowHTML(game, id, named, deferArt, totals)).join('');
}

/** The Items list: progress, shelves, search, a page of rows. */
export function itemsListHTML(game, st, { ids, fixed, named } = itemMatches(game, st), deferArt = false) {
  const shown = ids.slice(0, Math.max(ITEM_PAGE, st.shown || ITEM_PAGE));
  let html = `<div class="cx-count">${itemCount(ids.length, fixed)}</div>`;
  if (!ids.length) return html + '<div class="modal-hint">No items match.</div>';
  html += `<div class="cx-list">${itemRows(game, shown, named, deferArt)}</div>`;
  if (shown.length < ids.length) html += `<button type="button" class="cx-more" data-more="1">${itemMore(ids.length - shown.length)}</button>`;
  return html;
}

/** The Items home: a found counter, search, found filter, shelves and the list. */
export function itemsHomeHTML(game, st, deferArt = false) {
  const all = obtainableItems(game);
  const found = all.filter((id) => game?.discovery?.items.has(id)).length;
  const sel = (v, label) => `<option value="${v}"${st.disc === v ? ' selected' : ''}>${label}</option>`;
  return `<div class="cx-head"><span class="cx-head-art">${tabIconSVG('inventory', 44)}</span>${barHTML(found, all.length)}</div>` +
    '<div class="cx-filters ency-filters">' +
    `<input type="search" class="bank-search cx-search ency-search" data-search="items" placeholder="Search items…" aria-label="Search items" value="${esc(st.search || '')}">` +
    `<select class="cx-select" data-disc="1" aria-label="Discovery status">${sel('all', 'All items')}${sel('seen', 'Found')}${sel('unseen', 'Not found yet')}</select></div>` +
    `<div class="sgx-chips ency-chips">${itemShelves().map((c) => `<button type="button" class="sgx-chip${st.cat === c.id ? ' on' : ''}" data-cat="${esc(c.id)}">${esc(c.name)}</button>`).join('')}</div>` +
    `<div class="ency-results">${itemsListHTML(game, st, undefined, deferArt)}</div>`;
}

/** One item's page: what it is and the nearest source (with Go), then the
 *  skill guide's sources and uses. */
export function itemEntryHTML(game, id, st = {}) {
  const it = getItem(id), seen = !!game?.discovery?.items.has(id);
  const usage = glyphUsageHTML(id);
  const src = nearestSource(game, id);
  const shops = shopsFor(id, game);
  const goText = src ? { node: 'Gather at', shop: 'Buy from', drop: 'Hunt' }[src.kind] : '';
  let html = `<div class="ency-item-top item-plate"><span class="item-plate-art">${itemIcon(id, 64, seen)}</span>` +
    `<div class="ency-item-id item-plate-copy"><div class="cx-entry-name item-plate-title">${esc(it.name)}</div>` +
    (usage ? '' : `<div class="cx-entry-lvl">${esc(itemKind(id))}</div>`) + '</div><div class="ency-item-copy">' +
    (usage || (seen ? `<div class="cx-examine">${esc(it.examine || '')}</div>` : '')) +
    (seen ? '' : '<div class="cx-entry-kc">Not found yet: get one to tick it off.</div>') +
    `<div class="cx-note">${it.value ? `Worth ${formatNumber(it.value)} coins` : 'No shop value'}` +
    (shops.length ? ` · sold at ${shops.slice(0, 2).map((s) => `${esc(s.name)} (${formatNumber(s.price)} gp)`).join(', ')}` : '') + '</div></div></div>';
  html += '<div class="cx-go-row ency-go-row">' + (src
    ? `<span class="cx-dist">Nearest: ${esc(goText)} ${esc(src.label)}, ${formatNumber(src.dist)} tiles away</span>` +
      `<button type="button" class="wm-go cx-map" data-mapxy="${src.x},${src.y}" data-label="${esc(src.label)}">Map</button>` +
      `<button type="button" class="wm-go" data-gosrc="${esc(id)}">Go</button>`
    : '<span class="cx-dist">No source you can use nearby yet.</span>') + '</div>';
  html += gearFactsHTML(game, id);
  // The skill guide's page, minus its own heading (the top above replaces it).
  const page = itemPageHTML(game, id, st, { hideHeader: true });
  return `<div class="cx-entry ency-entry">${html}${page}</div>`;
}

const STYLE_NAME = { melee: 'melee', ranged: 'ranged', magic: 'magic', dance: 'dance' };
/** A piece of gear's own box: its stats, where it ranks in its slot, whether
 *  you can wear it, and how it compares with what you wear now (the same
 *  verdict as the bag's badges: what Equip best would do), with Compare for the details. */
export function gearFactsHTML(game, id) {
  const it = getItem(id), eq = it.equip;
  if (!eq || it.tool) return '';
  const tier = game?.equipment?.signatureTier?.(id);
  const stats = Object.entries(tier ? game.equipment.baseBonuses(id) : eq.bonuses || {}).filter(([k, v]) => v && STAT_LABELS[k])
    .map(([k, v]) => [gearStatValue(k, v, true), STAT_LABELS[k]]);
  if (eq.slot === 'weapon') stats.push([`${Number(baseAttackSeconds(id).toFixed(3))}s`, 'base attack time']);
  const t = displayGearTier(id);
  const tackle = isTackleBox(id);
  const slot = tackle ? 'tackle box' : eq.slot;
  const kind = eq.slot === 'weapon' ? `${STYLE_NAME[weaponStyle(id)] || ''} weapons` : tackle ? 'tackle boxes' : `${slot} pieces`;
  const rank = tier ? `Signature Lv ${tier}` : t.rank ? `#${formatNumber(t.rank)} of ${formatNumber(t.of)} ${kind}` : '';
  let wear = eq.combatLevel ? `Needs ${esc(gearLevelText(eq))}` : '';
  if (game?.skills) {
    const m = meetsReq(id, game.skills);
    if (!m.ok) wear = `<span class="gear-tag lock">Needs ${esc(gearLevelText(eq, game.skills))}</span>`;
    else {
      const status = game._canEquipNow && !game._canEquipNow(id) ? 'Not for your class' : 'You can wear it';
      wear = [wear, status].filter(Boolean).join(' · ');
    }
  }
  let vs = '';
  const cmp = game?.equipment ? compareGear(id, baseGearGame(game).equipment, null, null, game.combatMode?.() || null) : null;
  if (cmp) {
    const worn = cmp.worn ? esc(getItem(cmp.worn).name) : '';
    // The verdict is the bag's badge (gearmark.js): what Equip best would do.
    // The stat changes after it are base stats.
    const mark = gearMarker(game)(id);
    const d = cmp.deltas.length ? ` Base stats: ${esc(deltaText(cmp.deltas))}.` : '';
    vs = cmp.verdict === 'worn' ? 'You are wearing it.'
      : mark ? `${gearMarkIcon(mark)}<b class="ency-${mark === 'up' ? 'upgrade' : 'downgrade'}">${mark === 'up'
        ? `Equip best would wear this${worn ? ` over your ${worn}` : ''}` : `Equip best would keep your ${worn || 'gear'}`}</b>.${d}`
        : cmp.verdict === 'empty' ? `Your ${slot} slot is empty: this would fill it.${d}`
          : cmp.verdict === 'style' ? `${gearMarkIcon('style')}A ${STYLE_NAME[weaponStyle(id)] || ''} weapon; your ${worn} fights another way.${d}`
            : game._canEquipNow?.(id) ? `${gearMarkIcon('same')}<b class="ency-same">Equip best would leave your ${worn} as it is</b>${cmp.otherType ? ' (another weapon type)' : ''}.${d}`
              : `Against your ${worn}:${d}`;
  }
  return '<section class="ency-gearbox"><h4 class="ency-h4">As gear</h4>' +
    `<div class="ency-stats">${stats.map(([value, label]) => `<span class="ency-stat"><b>${esc(value)}</b> ${esc(label)}</span>`).join('')}</div>` +
    (game?.enchanting?.has(id) ? glyphTipHTML(game, id) : '') +
    `<div class="cx-note">${[esc(rank), wear].filter(Boolean).join(' · ')}</div>` +
    (vs ? `<div class="cx-note ency-vs"><span>${vs}</span>${gearCompareButtonHTML(id)}</div>` : '') + '</section>';
}

// ---------------- Search tab's discoveries ----------------

/** Every discovery category, grouped, with a Claim button on a finished one. */
export function discoveriesHTML(game) {
  const cats = discoveryCategories(game);
  const tot = discoveryTotals(game);
  const groups = [...new Set(cats.map((c) => c.group))];
  return `<section class="ency-disc"><h3 class="ency-h3">Your discoveries</h3>${barHTML(tot.seen, tot.total, 'Everything ')}` +
    groups.map((g) => `<h4 class="ency-h4">${esc(g)}</h4><div class="ency-cats">` + cats.filter((c) => c.group === g).map((c) =>
      `<div class="ency-cat${c.done ? ' done' : ''}"><span class="ency-cat-name">${c.icon} ${esc(c.name)}</span>` +
      `<span class="cx-bar"><i style="width:${pctOf(c.seen, c.total)}%"></i></span><b>${formatNumber(c.seen)}/${formatNumber(c.total)}</b>` +
      (c.done && !c.claimed ? `<button type="button" class="wm-go ency-claim" data-claim="${esc(c.id)}">Claim</button>`
        : c.claimed ? '<span class="ency-claimed">✓ Claimed</span>'
          : `<span class="ency-reward" title="The reward for finding them all">${formatNumber(c.reward.coins)} gp</span>`) +
      '</div>').join('') + '</div>').join('') +
    `<div class="cx-note">Finish a category for coins and ${'forager’s lamps'} (rub one for XP in a gathering skill).</div></section>`;
}

// ---------------- The window ----------------

/** The whole page for a view, switch on top. */
export function encyclopediaPageHTML(ui, view, { headerBack = false, deferArt = false } = {}) {
  const game = ui.game, st = encyState(ui);
  let page = '';
  if (view === 'items') {
    const s = st.items;
    const allItems = s.id && !headerBack ? '<button type="button" class="cx-back" data-back="items">All items</button>' : '';
    page = allItems + (s.id ? itemEntryHTML(game, s.id, s) : itemsHomeHTML(game, s, deferArt));
  } else if (view === 'places') {
    const s = st.places;
    const allPlaces = headerBack ? '' : '<button type="button" class="cx-back" data-back="places">All places</button>';
    page = s.id ? allPlaces + regionPageHTML(game, s.id) : regionListHTML(game);
  } else if (view === 'foryou') page = forYouHTML(game);
  else if (st.search.shop) page = (headerBack ? '' : '<button type="button" class="cx-back" data-back="search">Search</button>') + shopPageHTML(game, st.search.shop);
  else page = searchHTML(ui, st.search) + discoveriesHTML(game);
  return `<div class="ency-wrap cp-wrap-ency">${codexSwitchHTML(view)}${page}</div>`;
}

/** Draw a view into the modal body and wire it. `flip(view)` switches the
 *  window to another section (Monsters or the Compendium). */
export function renderEncyclopedia(ui, body, view, flip, { back } = {}) {
  if (!body) return;
  const game = ui.game, st = encyState(ui);
  const headerBack = !back && !!ui.setModalBack;
  body.innerHTML = encyclopediaPageHTML(ui, view, { headerBack, deferArt: true });
  const wrap = body.querySelector?.('.ency-wrap');
  if (!wrap) return;
  if (view === 'places') showLandmarkArt(body, wrap);
  if (view==='items'&&st.items.id&&game.discovery?.items?.has(st.items.id)) {
    menuItemModel(wrap.querySelector('.ency-item-top'),game,st.items.id);
  }
  const watchIcons = (results, start) => {
    if (results) watchListArt(body, results, (row, art) => {
      art.innerHTML = itemIcon(row.dataset.item, 36, !row.classList.contains('unseen'));
    }, start);
  };
  watchIcons(wrap.querySelector('.ency-results'));
  let searchPending = false;
  const redraw = (top = false) => { const sc = body.scrollTop; renderEncyclopedia(ui, body, view, flip, { back }); body.scrollTop = top ? 0 : sc; };
  const toList = (list) => {
    const section = st[list], key = list === 'search' ? 'shop' : 'id';
    const id = list === 'items' ? section.listFocus || section.id : section[key];
    section[key] = null;
    if (list === 'items') section.listFocus = null;
    redraw(true);
    body.scrollTop = section.listScroll || 0;
    const data = list === 'items' ? 'item' : list === 'places' ? 'region' : 'shop';
    const origin = [...body.querySelectorAll?.(`[data-${data}]`) || []].find((node) => node.dataset[data] === id);
    (origin || body.querySelector('[data-search]'))?.focus?.({ preventScroll: true });
  };
  const refreshList = (matches) => {
    searchPending = false;
    const results = wrap.querySelector('.ency-results');
    if (results) {
      results.innerHTML = itemsListHTML(game, st.items, matches, true);
      watchIcons(results);
    }
  };
  const showMore = (button) => {
    const results = wrap.querySelector('.ency-results');
    if (!results) return;
    const keepFocus = body.ownerDocument?.activeElement === button;
    if (searchPending) refreshList();
    const grid = results.querySelector('.cx-list');
    const more = results.querySelector('[data-more]');
    if (!grid || !more) {
      if (keepFocus) wrap.querySelector('[data-search="items"]')?.focus({ preventScroll: true });
      return;
    }
    const matches = itemMatches(game, st.items);
    const { ids, fixed, named } = matches;
    const start = grid.children.length, scroll = body.scrollTop;
    st.items.shown = start + ITEM_PAGE;
    // Discovery can change the filtered list while this screen is open.
    if (Array.from(grid.children).some((row, i) => row.dataset.item !== ids[i]
      || row.classList.contains('unseen') === !!game.discovery?.items.has(ids[i]))) refreshList(matches);
    else {
      const page = ids.slice(start, st.items.shown);
      grid.insertAdjacentHTML('beforeend', itemRows(game, page, named, true));
      watchIcons(results, start);
      const count = results.querySelector('.cx-count'), label = itemCount(ids.length, fixed);
      if (count.innerHTML !== label) count.innerHTML = label;
      const left = ids.length - start - page.length;
      if (left > 0) more.textContent = itemMore(left);
      else more.remove();
    }
    body.scrollTop = scroll;
    if (keepFocus) {
      const rows = results.querySelector('.cx-list')?.children;
      (rows?.[start] || rows?.[rows.length - 1] || wrap.querySelector('[data-search="items"]'))?.focus({ preventScroll: true });
    }
  };
  if (headerBack) {
    const label = view === 'items' && st.items.id ? 'All items' : view === 'places' && st.places.id ? 'All places'
      : view === 'search' && st.search.shop ? 'Search' : '';
    ui.setModalBack(label ? () => toList(view) : null, label);
  }
  wrap.addEventListener('click', (ev) => {
    const t = ev.target.closest?.('button, [data-view]');
    if (!t || t.closest('[data-ency]')) return;   // links are links.js's
    const d = t.dataset;
    if (d.gearCompare) { openGearComparison(ui, d.gearCompare, { trigger: t }); return; }
    if (handleItemSourceAction(ui, d, { trigger: t })) return;
    const its = st.items;
    if (d.view) { if (d.view !== view) flip?.(d.view); return; }
    if (d.back) { toList(d.back); return; }
    if (d.shop) { if (!st.search.shop && view === 'search') st.search.listScroll = body.scrollTop; st.search.shop = d.shop; noteRecent(ui, 'shop', d.shop); if (view !== 'search') flip?.('search'); else redraw(true); return; }
    if (d.quest || d.achievement) {
      ui.closeModal?.();
      ui.revealJournalEntry(d.quest ? 'quest' : 'achievement', d.quest || d.achievement);
      return;
    }
    if (d.questgo) { ui.closeModal?.(); game.questTravel?.(d.questgo); return; }
    if (d.item) {
      if (!its.id) {
        its.listScroll = view === 'items' ? body.scrollTop : 0;
        its.listFocus = view === 'items' ? d.item : null;
      }
      its.id = d.item;
      its.allDrops = its.allBoss = its.allChampions = its.allSignatures = its.allClassDrops = its.allMatchedGear = its.allThen = false;
      noteRecent(ui, 'item', d.item);
      if (view !== 'items') flip?.('items'); else redraw(true);
      return;
    }
    if (d.region) { if (!st.places.id && view === 'places') st.places.listScroll = body.scrollTop; st.places.id = d.region; noteRecent(ui, 'region', d.region); if (view !== 'places') flip?.('places'); else redraw(true); return; }
    if (d.more) { showMore(t); return; }
    if (d.cat) { its.cat = d.cat; its.shown = ITEM_PAGE; redraw(); return; }
    if (d.all) { its[d.all] = true; redraw(); return; }
    if (d.allthen) { its.allThen = true; redraw(); return; }
    if (d.seeall) {
      // The whole list in its own section, already searched.
      const q = searchAll(game, st.search.query || '').corrected || st.search.query || '';
      if (d.seeall === 'items') { Object.assign(its, { search: q, cat: 'all', disc: 'all', shown: ITEM_PAGE, id: null }); }
      else if (d.seeall === 'monsters') { const c = ui._codex; if (c) Object.assign(c, { search: q, id: null, shown: 40 }); }
      else if (d.seeall === 'compendium') { const c = ui._compendium; if (c) Object.assign(c, { query: q, id: null }); }
      flip?.(d.seeall);
      return;
    }
    if (d.claim) { claimDiscovery(game, d.claim); redraw(); return; }
    if (d.purse) { ui.openCoinPurse?.(d.purse); return; }   // For you's coins (economyui.js)
    if (d.visitGiver) {
      if (!visitDistrictGiver(ui, d.visitGiver)) game.msg('You can’t visit just now. Try again in a moment.', 'system');
      return;
    }
    if (d.mapxy) {
      const [x, y] = d.mapxy.split(',').map(Number);
      const point = d.mapGiver ? giverPosition(game, d.mapGiver) : { x, y };
      if (!point) return;
      ui.openWorldMap?.({ ...point, label: d.label || '' }, { back: ui.rememberModal?.(t), returnTask: ui.modal?.returnTask });
      return;
    }
    if (d.goxy) {
      const [x, y] = d.goxy.split(',').map(Number);
      const modal = ui.modal, task = modal?.returnTask;
      if (game.travelToTile({ x, y })) {
        if (ui.modal === modal) ui.closeModal?.();
        if (task) ui.setSourceReturn?.(task);
      }
      return;
    }
    if (d.monster) { openEntry(ui, 'monster', d.monster, { region: d.habitat, back: ui.rememberModal?.(t), backLabel: ui.modal?.title }); return; }
    if (d.article) { openEntry(ui, 'article', d.article, { returnTask: ui.modal?.returnTask }); return; }
    if (d.skill) { openEntry(ui, 'skill', d.skill, { back: ui.rememberModal?.(t), backLabel: ui.modal?.title }); }
  });
  // Batch typing on the existing HUD queue and keep the controls mounted.
  const queueSearch = (draw) => {
    searchPending = true;
    const run = () => {
      if (!searchPending || body.querySelector('.ency-wrap') !== wrap) return;
      searchPending = false;
      draw();
    };
    if (typeof ui._soon === 'function') ui._soon('encySearch', run, 80);
    else run();
  };
  wrap.querySelector('[data-search="items"]')?.addEventListener('input', (e) => { st.items.search = e.target.value; st.items.shown = ITEM_PAGE; queueSearch(refreshList); });
  wrap.querySelector('[data-disc]')?.addEventListener('change', (e) => { st.items.disc = e.target.value; st.items.shown = ITEM_PAGE; refreshList(); });
  wrap.querySelector('[data-search="all"]')?.addEventListener('input', (e) => {
    st.search.query = e.target.value;
    queueSearch(() => {
      const r = wrap.querySelector('.ency-search-results');
      if (r) r.innerHTML = searchResultsHTML(ui, st.search.query);
    });
  });
}

/** Open any entry by kind: 'monster', 'item', 'region', 'skill', 'article' or 'shop'. */
export function openEntry(ui, kind, id, { back, backLabel, returnTask, region } = {}) {
  if (!ui || !id) return;
  const st = encyState(ui);
  const navigation = { back, backLabel, returnTask: returnTask ?? ui.modal?.returnTask ?? modalReturnTask(back, backLabel) };
  if (kind === 'monster' && CODEX_IDS.includes(id)) { noteRecent(ui, 'monster', id); openCodex(ui, id, { ...navigation, region }); return; }
  if (kind === 'article') { noteRecent(ui, 'article', id); openCompendium(ui, id, navigation); return; }
  if (kind === 'skill') { openSkillGuide(ui, id, navigation); return; }
  if (kind === 'item' && ITEMS[id]) {
    const items = st.items;
    items.id = id;
    items.listFocus = null;
    items.listScroll = 0;
    items.allDrops = items.allBoss = items.allChampions = items.allSignatures = items.allClassDrops = items.allMatchedGear = items.allThen = false;
    noteRecent(ui, 'item', id);
    openCodex(ui, null, { view: 'items', ...navigation });
    return;
  }
  if (kind === 'region') { st.places.id = id; noteRecent(ui, 'region', id); openCodex(ui, null, { view: 'places', ...navigation }); return; }
  if (kind === 'shop') { st.search.shop = id; noteRecent(ui, 'shop', id); openCodex(ui, null, { view: 'search', ...navigation }); }
}

/** Open the Search section with these words already typed (the command search's last row). */
export function openSearch(ui, query = '') {
  if (!ui) return;
  const st = encyState(ui);
  st.search.query = String(query || '');
  st.search.shop = null;
  openCodex(ui, null, { view: 'search' });
}

/** A Monster's name as the encyclopedia shows it ("???" until defeated). */
export const monsterLabel = (game, id) => (game?.kills?.[id] > 0 ? getNpc(id).name : '???');
