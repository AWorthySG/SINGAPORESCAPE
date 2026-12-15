// One live panel per view. Move the original section, preserving its IDs,
// focusable controls, event listeners, filters and refresh subscriptions.
import { CRAFT } from '../data/crafting.js';
import { SMITH, SMELT } from '../data/smithing.js';
import { EQUIP_SLOTS } from '../game/equipment.js';
import { getItem } from '../data/items.js';
import { TACKLE, WATER_SITES, selectCatches, siteLevel } from '../data/fishingWaters.js';
import { OBJECTS } from '../data/objects.js';
import { itemIconSVG } from '../render/icons.js';

const titles = {
  inventory: 'Bag', equipment: 'Gear', skills: 'Skills', combat: 'Abilities',
  prayer: 'Blessings', stats: 'Stats', quests: 'Quests', achievements: 'Awards',
};
const STORE = 'ss_desk_windows_v1';
const clamp = (x, min, max) => Math.min(max, Math.max(min, x));
const number = (n) => n.toLocaleString('en-GB');
const node = (tag, cls, text) => {
  const el = document.createElement(tag);
  if (cls) el.className = cls;
  if (text != null) el.textContent = text;
  return el;
};
function button(label, text, action) {
  const el = node('button', '', text);
  el.type = 'button';
  el.title = label;
  el.setAttribute('aria-label', label);
  el.addEventListener('click', action);
  return el;
}

export function installDeskWindows(ui) {
  const menu = ui.el.sidepanel, body = document.getElementById('panel-body');
  if (!menu || !body) return;
  const desktop = window.matchMedia('(pointer: fine) and (hover: hover) and (min-width: 900px) and (min-height: 500px)');
  const windows = new Map();
  let layer = 5, memory = {}, reference, lastActive;
  try {
    const stored = JSON.parse(localStorage.getItem(STORE));
    if (stored && typeof stored === 'object' && !Array.isArray(stored)) memory = stored;
  } catch { /* Private session. */ }

  const save = () => {
    try { localStorage.setItem(STORE, JSON.stringify(memory)); } catch { /* Keep in this session. */ }
  };
  const remember = (entry) => {
    const { x, y, w, h, dock } = entry;
    memory[entry.key] = { x, y, w, h, dock };
    save();
  };
  function place(e) {
    const width = window.innerWidth, height = window.innerHeight;
    e.w = clamp(e.w, 304, width - 24);
    e.h = clamp(e.h, 168, height - 24);
    const w = e.mini ? 276 : e.w, h = e.mini ? 42 : e.h;
    e.x = e.dock === 'left' ? 10 : e.dock === 'right' ? width - w - 10 : clamp(e.x, 8, width - w - 8);
    e.y = clamp(e.y, 8, height - h - 8);
    Object.assign(e.frame.style, { left: e.x + 'px', top: e.y + 'px', width: w + 'px', height: h + 'px' });
    e.dockBtn.textContent = e.dock === 'left' ? '⇥' : e.dock === 'right' ? '⤢' : '⇤';
    e.dockBtn.title = e.dock === 'left' ? 'Dock right' : e.dock === 'right' ? 'Undock' : 'Dock left';
    e.dockBtn.setAttribute('aria-label', e.dockBtn.title);
  }
  function focus(e) {
    if (lastActive === e) return;
    lastActive?.frame.classList.remove('dw-active');
    e.frame.classList.add('dw-active');
    e.frame.style.zIndex = String(++layer);
    lastActive = e;
  }
  function restore(e) {
    if (!e) return;
    ui._dropTips?.();
    e.section.classList.add('hidden');
    e.anchor.replaceWith(e.section);
    if (e.key === 'inventory') { ui._invViewport = null; ui._invStale = true; }
    e.frame.remove();
    windows.delete(e.key);
    if (lastActive === e) lastActive = null;
    if (!windows.size) menu.classList.remove('dw-host');
  }
  function close(e, back = false) {
    restore(e);
    if (back) ui.showPanelView(e.key);
    if (!ui.modal) (menu.querySelector('.tab-btn.active') || float).focus({ preventScroll: true });
  }
  function minimise(e, mini) {
    e.mini = mini;
    e.frame.classList.toggle('dw-mini', mini);
    e.scroll.hidden = mini;
    e.minBtn.textContent = mini ? '□' : '−';
    e.minBtn.title = mini ? 'Restore window' : 'Minimise window';
    e.minBtn.setAttribute('aria-label', e.minBtn.title);
    place(e);
    if (!mini) {
      ui._catchUpPanels();
      if (e.key === 'inventory' && ui._invStale) ui.renderInventory();
      if (e.key === 'stats') ui.renderStatsPanel();
    }
  }
  function grip(e, handle, resize) {
    let from;
    const move = (dx, dy) => {
      if (resize) { e.w = from.w + dx; e.h = from.h + dy; }
      else { e.dock = ''; e.x = from.x + dx; e.y = from.y + dy; }
      place(e);
    };
    handle.addEventListener('pointerdown', ev => {
      if (ev.button !== 0 || from) return;
      ev.preventDefault();
      from = { id: ev.pointerId, x: e.x, y: e.y, w: e.w, h: e.h, left: ev.clientX, top: ev.clientY };
      handle.setPointerCapture(ev.pointerId);
    });
    handle.addEventListener('pointermove', ev => {
      if (from?.id === ev.pointerId) move(ev.clientX - from.left, ev.clientY - from.top);
    });
    handle.addEventListener('lostpointercapture', () => { from = null; remember(e); });
    handle.addEventListener('keydown', ev => {
      if (from || !['ArrowRight', 'ArrowLeft', 'ArrowUp', 'ArrowDown'].includes(ev.key)) return;
      ev.stopPropagation(); ev.preventDefault();
      from = { x: e.x, y: e.y, w: e.w, h: e.h };
      const step = ev.shiftKey ? 32 : 8;
      move((Number(ev.key === 'ArrowRight') - Number(ev.key === 'ArrowLeft')) * step,
        (Number(ev.key === 'ArrowDown') - Number(ev.key === 'ArrowUp')) * step);
      from = null;
      remember(e);
    });
  }
  function popOut(key) {
    if (!desktop.matches || ui.modal || !Object.hasOwn(titles, key)) return;
    const open = windows.get(key);
    if (open) { minimise(open, false); focus(open); open.title.focus(); return; }
    const section = body.querySelector('.panel-view[data-view="' + key + '"]');
    if (!section) return;
    if (ui._panelView !== key) ui.showPanelView(key);
    const anchor = document.createComment('Return ' + key + ' here');
    const frame = node('section', 'dw-window');
    frame.setAttribute('aria-label', titles[key] + ' window');
    const title = node('span', 'dw-grab', titles[key]);
    title.tabIndex = 0;
    title.title = 'Drag or use arrow keys to move';
    const header = node('header', 'dw-head'), scroll = node('div', 'dw-scroll');
    const gripCorner = node('span', 'dw-size', '◢');
    gripCorner.tabIndex = 0;
    gripCorner.title = 'Drag or use arrow keys to resize';
    gripCorner.setAttribute('aria-label', gripCorner.title);
    const pos = memory[key] || {}, offset = (windows.size % 4) * 36;
    const e = { key, frame, anchor, section, scroll, title, mini: false,
      w: Number.isFinite(pos.w) ? pos.w : Math.min(420, innerWidth * .38),
      h: Number.isFinite(pos.h) ? pos.h : Math.min(570, innerHeight * .65),
      x: Number.isFinite(pos.x) ? pos.x : 16 + offset,
      y: Number.isFinite(pos.y) ? pos.y : 80 + offset,
      dock: ['left', 'right'].includes(pos.dock) ? pos.dock : '' };
    e.dockBtn = button('Dock left', '⇤', () => {
      e.dock = e.dock === 'left' ? 'right' : e.dock === 'right' ? '' : 'left';
      if (!e.dock) e.x = (innerWidth - e.w) / 2;
      place(e); remember(e);
    });
    e.minBtn = button('Minimise window', '−', () => minimise(e, !e.mini));
    header.append(title, e.dockBtn, e.minBtn, button('Return to menu', '↩', () => close(e, true)),
      button('Close ' + titles[key], '×', () => close(e)));
    const top = body.scrollTop;
    section.before(anchor);
    scroll.appendChild(section);
    frame.append(header, scroll, gripCorner);
    windows.set(key, e);
    menu.classList.add('dw-host');
    menu.appendChild(frame);
    frame.addEventListener('pointerdown', () => focus(e), true);
    frame.addEventListener('focusin', () => focus(e));
    grip(e, title, false); grip(e, gripCorner, true);
    focus(e); place(e);
    // Show the next available tab in the normal menu. Settings always
    // stays in the main dock, so there is never an empty panel.
    const next = ['inventory', 'equipment', 'skills', 'stats', 'quests', 'settings'].find(id => !windows.has(id));
    ui.showPanelView(next);
    // Reattach the Bag's deferred thumbnails to the new scrolling container
    // after the old observer has released the panel.
    if (key === 'inventory') ui._soon('floatBag', () => ui.renderInventory());
    scroll.scrollTop = top;
    title.focus({ preventScroll: true });
  }

  const float = button('Pin this view in a floating window', '⧉', () => {
    if (Object.hasOwn(titles, ui._panelView)) popOut(ui._panelView);
    else ui.openDeskWindows();
  });
  float.className = 'dw-float';
  ui.el.panelHead.insertBefore(float, ui.el.panelHead.querySelector(':scope > #panel-find'));
  ui.el.panelHead.classList.add('dw-has-float');   // the header tightens for it (desk-windows.css)
  ui.openDeskWindows = () => {
    if (!desktop.matches || ui.modal?.locked) return;
    ui.openModal('Arrange windows', host => {
      const wrap = node('div', 'dw-picker');
      wrap.append(node('p', '', 'Keep a view open while you play. Drag its title to move, or its lower corner to resize. Select its menu tab to bring it back.'));
      for (const [key, label] of Object.entries(titles)) {
        wrap.append(button('Open ' + label, (windows.has(key) ? 'Show ' : 'Pin ') + label, () => {
          ui.closeModal(); popOut(key);
        }));
      }
      wrap.append(button('Close all floating windows', 'Close all', () => {
        for (const e of windows.values()) restore(e);
        ui.closeModal();
      }), button('Reset window positions', 'Reset layout', () => {
        memory = {}; save();
        for (const e of windows.values()) restore(e);
        ui.closeModal();
      }));
      wrap.append(node('p', '', 'In the Bank, Shop, Map and Codex, choose Compare to see your supplies, equipment, fishing guide or recipes alongside the window.'));
      host.replaceChildren(wrap);
    });
  };

  const clearReference = () => { reference?.destroy(); reference = null; };
  function updateReference() {
    clearReference();
    const modal = ui.modal;
    if (!desktop.matches || !modal || modal.locked) return;
    const kind = modal.title === 'Fishing · Bait & lures' ? 'fishing' : modal.kind;
    if (['bank', 'shop', 'worldmap', 'codex', 'skillguide', 'crafting-tracker', 'fishing',
      'smelt', 'smith', 'craft', 'cook', 'recipe', 'item-source'].includes(kind)) {
      reference = compare(ui);
    }
  }
  ui.deskWindows = {
    recall(key) { restore(windows.get(key)); },
    closeTop() {
      const top = [...windows.values()].filter(e => !e.mini).sort((a,b) => +b.frame.style.zIndex - +a.frame.style.zIndex)[0];
      if (!top) return false;
      close(top); return true;
    },
    clearReference,
    modalOpened() { queueMicrotask(() => { if (ui.modal) updateReference(); }); },
    closeComparison() { return reference?.hide() || false; }
  };
  const refresh = () => reference?.refresh();
  for (const ev of ['inventory', 'equipment', 'ammo', 'bank', 'fishingtackle', 'levelup']) ui.game.bus.on(ev, refresh);
  function mediaChanged() {
    float.hidden = !desktop.matches;
    if (!desktop.matches) for (const e of windows.values()) restore(e);
    updateReference();
  }
  desktop.addEventListener('change', mediaChanged);
  window.addEventListener('resize', () => { for (const e of windows.values()) place(e); });
  mediaChanged();
}

// Trade and travel windows own their actions and their focus trap. Show a
// searchable live reference INSIDE the dialog so a bank or shop action can
// never be invoked from a second, stale window.
function compare(ui) {
  const game = ui.game, win = ui.el.modalWindow;
  const bar = node('div', 'dw-strip'), pane = node('aside', 'dw-compare');
  pane.hidden = true;
  const select = node('select');
  select.setAttribute('aria-label', 'Compare alongside ' + ui.modal.title);
  select.append(new Option('Choose a reference', ''));
  const sources = { inventory: 'Bag', equipment: 'Worn gear', recipes: 'Recipes', fishing: 'Fishing guide' };
  for (const [id, label] of Object.entries(sources)) select.append(new Option(label, id));
  const query = node('input');
  query.type = 'search';
  query.setAttribute('aria-label', 'Filter comparison');
  query.autocomplete = 'off';
  const list = node('div', 'dw-list');
  list.tabIndex = 0;
  const next = button('Next results', 'Next ›', () => { page++; draw(); });
  const prev = button('Previous results', '‹ Prev', () => { page--; draw(); });
  const status = node('span');
  const pages = node('div', 'dw-pages');
  pages.append(prev, status, next);
  const off = button('Close comparison', 'Close', () => hide());
  off.hidden = true;
  bar.append(node('strong', '', 'Compare'), select, off);
  pane.append(query, list, pages);
  win.insertBefore(bar, ui.el.modalBody);
  win.append(pane);
  const size = 18;
  let page = 0, ticket, rows;
  function hide() {
    if (!select.value) return false;
    select.value = '';
    change(); select.focus({ preventScroll: true });
    return true;
  }
  function change() {
    const view = select.value;
    pane.hidden = off.hidden = !view;
    win.classList.toggle('dw-pair', !!view);
    pane.setAttribute('aria-label', sources[view] || 'Comparison');
    query.value = '';
    query.placeholder = view === 'recipes' ? 'Find product or material' : view === 'fishing' ? 'Fish, water or tackle' : 'Find an item';
    page = 0; rows = null;
    if (view) draw();
  }
  function item(id, title, detail) {
    const el = node('div', 'dw-line');
    const art = node('span');
    art.innerHTML = itemIconSVG(id, 34);
    const label = node('div');
    label.append(node('b', '', title), node('small', '', detail));
    el.append(art, label);
    return el;
  }
  function records(view) {
    if (view === 'inventory') {
      const tally = new Map();
      for (const slot of game.inventory.slots) if (slot) tally.set(slot.id, (tally.get(slot.id) || 0) + slot.qty);
      return [...tally].map(([id, n]) => ({ id, label: getItem(id).name, note: () => number(n) + ' in bag' }));
    }
    if (view === 'equipment') {
      return [...EQUIP_SLOTS, 'ammo'].flatMap(slot => {
        if (slot === 'ammo') {
          const ammo = game.equipment.ammo;
          return ammo ? [{ id: ammo.id, label: getItem(ammo.id).name, note: () => 'Ammo ×' + number(ammo.qty) }] : [];
        }
        const id = game.equipment.get(slot);
        if (!id) return [];
        const text = [slot, game.equipment.qualityIn(slot), 'Mastery ' + game.equipment.masteryRank(id)].filter(Boolean).join(' · ');
        return [{ id, label: getItem(id).name, words: text, note: () => text }];
      });
    }
    if (view === 'recipes') {
      const result = [];
      for (const [work, set] of [['Crafting', CRAFT], ['Smelting', SMELT], ['Smithing', SMITH]]) {
        for (const r of set) {
          const needs = r.inputs || [{ id: r.bar, qty: r.barCount }];
          if (!r.result || !needs.every(input => input.id)) continue;
          const label = getItem(r.result).name + (r.qty > 1 ? ' ×' + number(r.qty) : '');
          const words = [work, ...needs.map(i => getItem(i.id).name)].join(' ');
          const note = () => {
            const text = needs.map(i => getItem(i.id).name + ' ×' + number(i.qty || 1) + ' · ' +
              number(game.inventory.count(i.id)) + ' in bag · ' + number(game.bank.count(i.id)) + ' banked');
            return [work + ' ' + number(r.level || 1), ...text].join('\n');
          };
          result.push({ id: r.result, label, words, note });
        }
      }
      return result;
    }
    const result = [];
    const selected = game.fishingTackle || 'grub';
    const keys = Object.keys(TACKLE).sort((a,b) => Number(b === selected) - Number(a === selected));
    for (const key of keys) {
      const rig = TACKLE[key];
      for (const [site, water] of Object.entries(WATER_SITES)) {
        const def = OBJECTS[site], level = siteLevel(def, key);
        if (!Number.isFinite(level)) continue;
        const fish = selectCatches(def, key).map(c => getItem(c.id).name.replace(/^Raw /, '') + ' (' + number(c.level) + ')').join(', ');
        const label = water.name + ' · ' + rig.name;
        result.push({ id: rig.itemId, label, words: fish + ' ' + water.water,
          note: () => water.water + ' · Fishing ' + number(level) + ' · ' + number(game.inventory.count(rig.itemId)) + ' in bag\n' + fish });
      }
    }
    return result;
  }
  function draw(keep = false) {
    if (!select.value || !pane.isConnected) return;
    rows ||= records(select.value);
    const q = query.value.trim().toLowerCase();
    const filtered = q ? rows.filter(row => (row.label + ' ' + (row.words || '')).toLowerCase().includes(q)) : rows;
    const pages = Math.max(1, Math.ceil(filtered.length / size));
    page = clamp(page, 0, pages - 1);
    const savedScroll = keep ? list.scrollTop : 0;
    const visible = filtered.slice(page * size, (page + 1) * size);
    list.replaceChildren(...visible.map(row => item(row.id, row.label, row.note())));
    if (!visible.length) list.append(node('p', '', q ? 'No matches.' : 'Nothing here yet.'));
    list.scrollTop = savedScroll;
    status.textContent = (page + 1) + ' / ' + pages;
    prev.disabled = page === 0;
    next.disabled = page >= pages - 1;
  }
  query.addEventListener('input', () => { page = 0; draw(); });
  select.addEventListener('change', change);
  return {
    hide,
    refresh() {
      if (ticket || pane.hidden) return;
      ticket = requestAnimationFrame(() => {
        ticket = 0;
        if (select.value !== 'recipes') rows = null;
        draw(true);
      });
    },
    destroy() {
      if (ticket) cancelAnimationFrame(ticket);
      bar.remove(); pane.remove(); win.classList.remove('dw-pair');
    }
  };
}
