// Personal HUDs are browser preferences. Keep movement, life, boss warnings
// and the menu outside the editable layer so a reset is always reachable.
import { gameNow, requestGameFrame } from '../core/loop-controller.js';
import { getItem } from '../data/items.js';
import { currentTackleLabel } from './fishingui.js';

const STORE = 'ss_hud_arrangements_v1';
const names = {
  explore: 'Exploration', combat: 'Combat', boss: 'Boss hunting',
  life: 'Life skills', afk: 'AFK training', minimal: 'Minimalist',
};
const parts = {
  map: ['Map & travel', 'minimap-panel'], tasks: ['Objectives', 'quest-tracker'],
  log: ['Folded log', 'chatbox'], auto: ['Auto & Focus', 'auto-seg'],
  xp: ['XP counter', 'xp-hud'], bag: ['Supplies', 'hud-supplies'],
};
// Zero means tucked away. Never change the regular HUD's own folded state.
const defaults = {
  explore: [100, 100, 85, 85, 75, 0],
  combat: [65, 45, 55, 100, 85, 0],
  boss: [50, 0, 0, 100, 75, 100],
  life: [75, 55, 100, 100, 100, 90],
  afk: [45, 0, 75, 100, 100, 100],
  minimal: [0, 0, 0, 0, 0, 0],
};
const keys = Object.keys(parts);
const modes = ['portrait', 'landscape'];
const builtIn = ['standard', 'compact', 'classic'];
// Standard follows the available space. Explicit layouts always take
// precedence, including independently saved portrait and landscape views.
export function useCompactHud(selection, phone) {
  return selection === 'compact' || (selection === 'standard' && phone);
}
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const safe = (v, min, max, fallback) => Number.isFinite(v) ? clamp(Math.round(v), min, max) : fallback;
const minSize = key => key === 'bag' || key === 'map' ? 85 : 100;

function layout(id, stored) {
  return Object.fromEntries(keys.map((key, i) => {
    const data = stored?.[key], alpha = defaults[id][i];
    return [key, {
      visible: typeof data?.visible === 'boolean' ? data.visible : alpha > 0,
      opacity: safe(data?.opacity, 35, 100, alpha || 100),
      size: safe(data?.size, minSize(key), 125, 100),
      x: safe(data?.x, 0, 100, null), y: safe(data?.y, 0, 100, null),
    }];
  }));
}

export function hudPreferences(raw) {
  return Object.fromEntries(modes.map(mode => {
    const o = raw?.[mode];
    return [mode, {
      selected: [...builtIn, 'adaptive', ...Object.keys(names)].includes(o?.selected) ? o.selected : 'standard',
      hand: ['left', 'right'].includes(o?.hand) ? o.hand : 'inherit',
      layouts: Object.fromEntries(Object.keys(names).map(id => [id, layout(id, o?.layouts?.[id])])),
    }];
  }));
}

export function activityLayout(mode, boss, auto, moving, idle) {
  if (boss) return 'boss';
  if (mode === 'combat') return 'combat';
  if (auto && idle >= 20000) return 'afk';
  if (mode === 'gather') return 'life';
  return !moving && idle >= 30000 ? 'minimal' : 'explore';
}

const box = (x, y, w, h) => ({ x, y, w, h });
const rect = el => {
  const r = el.getBoundingClientRect();
  return box(r.left, r.top, r.width, r.height);
};
const overlaps = (a, b) => a.x < b.x + b.w + 4 && a.x + a.w + 4 > b.x &&
  a.y < b.y + b.h + 4 && a.y + a.h + 4 > b.y;

// Try the requested centre, then the nearest free edges. No per-frame
// physics, no continuous layout reads and no moving the attack controls.
export function fitHudPart(bounds, blocked, w, h, x, y) {
  if (w > bounds.w || h > bounds.h) return null;
  const right = bounds.x + bounds.w - w, bottom = bounds.y + bounds.h - h;
  const xs = [clamp(x, bounds.x, right), bounds.x, right];
  const ys = [clamp(y, bounds.y, bottom), bounds.y, bottom];
  for (const b of blocked) {
    xs.push(b.x - w - 4, b.x + b.w + 4);
    ys.push(b.y - h - 4, b.y + b.h + 4);
  }
  let best, cost = Infinity;
  for (const left of xs) {
    if (left < bounds.x || left > right) continue;
    for (const top of ys) {
      if (top < bounds.y || top > bottom) continue;
      const d = (left - x) ** 2 + (top - y) ** 2;
      if (d >= cost) continue;
      const candidate = box(left, top, w, h);
      if (blocked.some(b => overlaps(candidate, b))) continue;
      if (!d) return candidate;
      best = candidate;
      cost = d;
    }
  }
  return best || null;
}

const fixed = '#hp-bar,#boss-bar,#wave-hud,#auto-pause,#joystick,#quickbar,#quick-slot,#panel-menu,' +
  '#life-actions,#combat-resources .orb,#target-btn,#step-btn,#attack-btn,#interact-btn,#hud-abilities,#ability-buttons button';
const byId = id => document.getElementById(id);
const part = key => byId(parts[key][1]);
const travel = () => byId('minimap-dock');
function home(el) {
  el.style.removeProperty('--he-x');
  el.style.removeProperty('--he-y');
  el.style.removeProperty('--he-scale');
  el.classList.remove('he-placed', 'he-tucked');
}

// Only re-fit on profile, viewport or control geometry changes. The map dock
// travels with the map. Its viewport-fixed XP pill remains independent.
function arrange(root, profile, autoActive) {
  const list = [], placed = [];
  for (const key of keys) {
    const el = part(key);
    if (!el) continue;
    const value = profile[key];
    const protect = (key === 'tasks' && el.classList.contains('starter-objective')) ||
      (key === 'auto' && autoActive) ||
      (key === 'map' && travel()?.querySelector('#active-route:not([hidden]),#task-return:not([hidden]),#world-event-hud:not([hidden]),#tp-grave:not(.hidden)'));
    const native = key === 'log' && !el.classList.contains('collapsed') ||
      key === 'map' && el.classList.contains('collapsed') || key === 'tasks' && protect;
    home(el);
    if (native) {
      el.classList.remove('he-piece');
      list.push({ el, key });
      continue;
    }
    el.classList.add('he-piece');
    el.style.setProperty('--he-opacity', (protect ? Math.max(75, value.opacity) : value.opacity) / 100);
    if (!value.visible && !protect && !el.contains(document.activeElement)) {
      el.classList.add('he-tucked');
      continue;
    }
    if (key === 'xp' && el.classList.contains('idle')) continue;
    const custom = key === 'bag' || value.x !== null || value.size !== 100;
    if (custom) {
      el.style.setProperty('--he-scale', value.size / 100);
      el.classList.add('he-placed');
    }
    list.push({ el, key, value: custom ? value : null });
  }
  if (!list.some(entry => entry.value)) return;
  const area = rect(root);
  const css = getComputedStyle(root);
  const pad = side => 8 + (parseFloat(css.getPropertyValue('--sa-' + side)) || 0);
  const bounds = box(area.x + pad('l'), area.y + pad('t'), area.w - pad('l') - pad('r'),
    area.h - pad('t') - pad('b'));
  const panel = byId('sidepanel');
  if (panel?.classList.contains('collapsed')) {
    const r = rect(panel);
    if (r.w > area.w * .75 && r.y > area.y + area.h / 2) bounds.h = Math.min(bounds.h, r.y - bounds.y - 6);
  }
  for (const control of root.querySelectorAll(fixed)) {
    const r = rect(control);
    if (r.w && r.h) placed.push(r);
  }
  // Keep the hero and the space immediately over their head visible.
  placed.push(box(area.x + area.w / 2 - 36, area.y + area.h / 2 - 56, 72, 92));
  const movable = [];
  for (const entry of list) {
    const { el, key, value } = entry;
    const r = rect(el);
    if (!r.w || !r.h) continue;
    if (key === 'map' && travel()) {
      const d = rect(travel());
      if (d.w && d.h) {
        r.w = Math.max(r.x + r.w, d.x + d.w) - Math.min(d.x, r.x);
        r.h = Math.max(r.y + r.h, d.y + d.h) - Math.min(d.y, r.y);
        r.x = Math.min(r.x, d.x);
        r.y = Math.min(r.y, d.y);
      }
    }
    if (value) movable.push({ ...entry, r });
    else placed.push(r);
  }
  for (const { el, value, r, key } of movable) {
    const x = value.x === null ? r.x : area.x + area.w * value.x / 100 - r.w / 2;
    const y = value.y === null ? r.y : area.y + area.h * value.y / 100 - r.h / 2;
    const fitted = fitHudPart(bounds, placed, r.w, r.h, x, y);
    if (!fitted) {
      home(el);
      if (key === 'bag') el.classList.add('he-tucked');
      else placed.push(r);
      continue;
    }
    el.style.setProperty('--he-x', (fitted.x - r.x) + 'px');
    el.style.setProperty('--he-y', (fitted.y - r.y) + 'px');
    placed.push(fitted);
  }
}

export function installHudEditor(ui) {
  const root = byId('game-root'), touch = ui._touchLayout;
  if (!root || !touch) return;
  let raw;
  try { raw = JSON.parse(localStorage.getItem(STORE)); } catch { /* First use. */ }
  let saved = hudPreferences(raw);
  const orientation = window.matchMedia('(orientation: landscape)');
  const mode = () => orientation.matches ? 'landscape' : 'portrait';
  const phone = window.matchMedia('(max-width: 600px), (max-height: 520px), (orientation: landscape) and (max-height: 600px) and (max-width: 1024px)');
  ui.compactTouchFrame = (view, width, height) => useCompactHud(saved[view].selected,
    width <= 600 || height <= 520 || (view === 'landscape' && width <= 1024 && height <= 600));
  const g = ui.game;
  const bag = document.createElement('div');
  bag.id = 'hud-supplies';
  bag.hidden = true;
  bag.innerHTML = '<span></span><b></b>';
  root.appendChild(bag);
  let active, signature, watching, queued, lastInput = gameNow();
  let suppliesDirty = true, lastKit, lastWear;
  const activity = () => activityLayout(root.dataset.hudMode, ui._battleCardFoe?.def?.boss || g.waves?.active,
    g.autoGather && (g._autoLife || g.player?.action) || g.autoQuest || g.parenting?.auto,
    g.player?.isMoving || g.player?.path?.length || g.player?.stick, gameNow() - lastInput);

  function inventory() {
    if (bag.hidden) return;
    const kit = g.player?.action?.type === 'fish' ? g.fishingTackle || 'grub' : '';
    const wear = kit && g.lureWear?.[kit];
    // Lure wear changes between inventory events. Update only the fishing
    // line on those ticks, without re-counting food and stacks.
    if (!suppliesDirty && lastKit === kit) {
      if (lastWear === wear) return;
      lastWear = wear;
      const line = currentTackleLabel(g, true);
      if (bag.lastChild.textContent !== line) bag.lastChild.textContent = line;
      return;
    }
    lastKit = kit;
    lastWear = wear;
    suppliesDirty = false;
    let stacks = 0, meals = 0;
    for (const slot of g.inventory.slots) {
      if (!slot) continue;
      stacks++;
      if (getItem(slot.id).heal) meals += slot.qty;
    }
    const title = 'Bag · ' + stacks.toLocaleString('en-GB') + (stacks === 1 ? ' stack' : ' stacks');
    const line = kit ? currentTackleLabel(g, true) : 'Food ×' + meals.toLocaleString('en-GB');
    if (bag.firstChild.textContent !== title) bag.firstChild.textContent = title;
    if (bag.lastChild.textContent !== line) bag.lastChild.textContent = line;
  }
  const sizes = typeof ResizeObserver === 'function' ? new ResizeObserver(() => schedule()) : null;
  const watch = () => {
    sizes?.disconnect();
    for (const el of [root, ...keys.map(part), travel(), ...root.querySelectorAll(fixed)]) if (el) sizes?.observe(el);
    watching = part('xp');
  };
  function schedule() {
    if (queued || !active) return;
    queued = true;
    requestGameFrame(() => {
      queued = false;
      if (!active) return;
      arrange(root, active, g.autoGather || g.autoBattle || g.autoQuest);
      ui.lane?.placeSoon?.();
    });
  }
  function sync(force = false) {
    const view = saved[mode()];
    const id = !touch.matches ? 'standard' : view.selected === 'adaptive' ? activity() : view.selected;
    if (builtIn.includes(id)) {
      ui.phoneField?.setActive(touch.matches && useCompactHud(id, phone.matches));
      if (!active && !force) return;
      sizes?.disconnect();
      active = null;
      ui.setHudHandedness?.();
      delete root.dataset.he;
      bag.hidden = true;
      for (const k of keys) {
        const el = part(k);
        if (!el) continue;
        home(el);
        el.classList.remove('he-piece');
        el.style.removeProperty('--he-opacity');
      }
      ui.lane?.placeSoon?.();
      return;
    }
    ui.phoneField?.setActive(false);
    const next = view.layouts[id];
    const changed = active !== next || force;
    if (changed) {
      active = next;
      ui.setHudHandedness?.(view.hand === 'inherit' ? undefined : view.hand === 'left');
      root.dataset.he = id;
      bag.hidden = !active.bag.visible;
      watch();
    } else if (watching !== part('xp')) { watch(); schedule(); }
    const flags = [root.dataset.hudMode, root.classList.contains('moves-open'), !!(g.autoBattle || g.autoQuest || g.autoGather),
      byId('chatbox')?.classList.contains('collapsed'), part('map')?.classList.contains('collapsed'),
      part('xp')?.classList.contains('idle'), ui._battleCardFoe?.def?.id, part('tasks')?.classList.contains('starter-objective')].join('/');
    if (changed || flags !== signature) { signature = flags; schedule(); }
    inventory();
  }
  const input = () => { lastInput = gameNow(); };
  root.addEventListener('pointerdown', input, { passive: true, capture: true });
  root.addEventListener('keydown', input, true);
  root.addEventListener('click', e => {
    if (active && e.target.closest?.('#chatbox,#minimap-panel,#hud-abilities,#quest-tracker,#auto-seg,#panel-collapse')) schedule();
  }, true);
  g.bus.on('inventory', () => { suppliesDirty = true; });
  g.bus.on('tick', () => { if (touch.matches && !g.backgroundProgress && !document.hidden) sync(); });
  ui.syncTouchHud = () => sync();
  const refresh = () => sync(true);
  window.addEventListener('resize', () => { if (touch.matches && active) schedule(); });
  touch.addEventListener?.('change', refresh);
  phone.addEventListener?.('change', refresh);
  orientation.addEventListener?.('change', refresh);
  ui.openHudEditor = () => {
    const draft = hudPreferences(saved);
    ui.openModal('Personalise HUD', body => {
      editor(body, draft, mode(), activity(), ui.savedTouchHand, () => {
        saved = hudPreferences(draft);
        try { localStorage.setItem(STORE, JSON.stringify(saved)); }
        catch { g.msg('HUD saved for this session only.', 'system'); }
        ui.closeModal();
        refresh();
      }, () => ui.openTouchLayout());
    });
    ui.modal.kind = 'personal-hud';
  };
  sync();
}

const options = list => Object.entries(list).map(([value, label]) =>
  '<option value="' + value + '">' + label + '</option>').join('');
const labels = Object.fromEntries(keys.map(k => [k, parts[k][0]]));
const shortNames = { map: 'Map', tasks: 'Goals', xp: 'XP', log: 'Log', auto: 'Auto', bag: 'Kit' };
const hints = {
  explore: 'Keep directions and objectives in view.',
  combat: 'Keep focus on health, targets and abilities.',
  boss: 'Clear the fight area and keep food counts visible.',
  life: 'See gathering progress, XP and supplies.',
  afk: 'Show your active work, supplies and log while training.',
  minimal: 'Keep movement, health, warnings and essential controls.',
};
const anchors = {
  portrait: { map: [80, 13], tasks: [26, 16], xp: [80, 34], auto: [25, 67], log: [24, 57], bag: [22, 32] },
  landscape: { map: [89, 22], tasks: [22, 30], xp: [31, 77], auto: [21, 61], log: [29, 90], bag: [52, 20] },
};
function slider(id, label, min, max) {
  return '<label class="he-slider"><span>' + label + '</span><input type="range" data-field="' + id +
    '" min="' + min + '" max="' + max + '"><output></output></label>';
}

function editor(body, draft, mode, activity, inherited, save, controls) {
  const pane = document.createElement('section');
  pane.className = 'he-editor';
  pane.innerHTML = `
    <div class="he-modes"><button type="button" data-view="portrait">Portrait</button><button type="button" data-view="landscape">Landscape</button></div>
    <label>During play<select data-field="selected">${options({ standard: 'Automatic · compact on phones', compact: 'Compact', classic: 'Original HUD', adaptive: 'Switch with activity', ...names })}</select></label>
    <button type="button" data-field="both">Use Compact in both orientations</button>
    <p class="he-intro" aria-live="polite"></p>
    <div class="he-custom">
      <label>Layout to edit<select data-field="layout">${options(names)}</select></label>
      <label>Thumb controls<select data-field="hand">${options({ inherit: 'Use Touch layout', right: 'Right-handed', left: 'Left-handed' })}</select></label>
      <div class="he-board">
        <div class="he-preview" aria-label="Preview of editable HUD" role="group">
          <span class="he-reserve he-hp">HP &amp; warnings</span>
          <span class="he-reserve he-joystick">Move</span>
          <span class="he-reserve he-attack">Actions</span>
          <span class="he-reserve he-menu">Menu</span>
          ${keys.map(k => '<button type="button" class="he-pin" data-part="' + k + '" aria-label="' + labels[k] + '">' + shortNames[k] + '</button>').join('')}
        </div>
        <div class="he-detail">
          <label>Component<select data-field="part">${options(labels)}</select></label>
          <label class="he-visible"><input type="checkbox" data-field="visible"> Show in play</label>
          ${slider('size', 'Size', 85, 125)}${slider('opacity', 'Opacity', 35, 100)}
          <button type="button" data-field="home">Reset position</button>
        </div>
      </div>
      <details><summary>Fine positioning</summary>${slider('x', 'Across', 0, 100)}${slider('y', 'Down', 0, 100)}</details>
      <p>Drag a label to move it. Dotted labels are hidden in play. Controls snap clear of your thumbs and character. Active routes, Auto modes and starter goals stay accessible.</p>
      <div class="he-pair"><button type="button" data-field="reset">Reset layout</button><button type="button" data-field="clear">Reset orientation</button></div>
    </div>
    <div class="he-save"><button type="button" data-field="touch">Save &amp; edit touch</button><button type="button" data-field="save" class="wm-go">Save HUD</button></div>`;
  body.replaceChildren(pane);
  const fields = Object.fromEntries([...pane.querySelectorAll('[data-field]')].map(el => [el.dataset.field, el]));
  const preview = pane.querySelector('.he-preview'), custom = pane.querySelector('.he-custom');
  const pins = [...preview.querySelectorAll('.he-pin')];
  const current = () => draft[mode];
  const config = () => current().layouts[fields.layout.value];
  const selection = () => config()[fields.part.value];
  const left = () => current().hand === 'inherit' ? inherited?.(mode) : current().hand === 'left';
  const coords = (k, entry) => {
    const [x, y] = anchors[mode][k];
    return [entry.x ?? (left() && (k === 'log' || k === 'auto') ? 100 - x : x), entry.y ?? y];
  };
  function paint() {
    const profile = config(), key = fields.part.value;
    preview.dataset.mode = mode;
    preview.classList.toggle('he-left', left());
    for (const pin of pins) {
      const k = pin.dataset.part, item = profile[k];
      const [x, y] = coords(k, item);
      pin.setAttribute('aria-pressed', String(k === key));
      pin.classList.toggle('he-off', !item.visible);
      pin.style.left = 'clamp(24px, ' + x + '%, 100% - 24px)';
      pin.style.top = 'clamp(24px, ' + y + '%, 100% - 24px)';
      pin.style.setProperty('--he-sample', item.size / 100);
      pin.style.setProperty('--he-ink', Math.max(.5, item.opacity / 100));
    }
    const item = selection();
    const [x, y] = coords(key, item);
    fields.visible.checked = item.visible;
    fields.size.min = minSize(key);
    for (const name of ['size', 'opacity', 'x', 'y']) {
      const el = fields[name];
      el.value = name === 'x' ? x : name === 'y' ? y : item[name];
      el.nextElementSibling.textContent = el.value + '%';
      el.setAttribute('aria-valuetext', el.value + '%');
    }
  }
  function show() {
    const view = current();
    const adaptive = view.selected === 'adaptive';
    fields.selected.value = view.selected;
    fields.hand.value = view.hand;
    const fixed = builtIn.includes(view.selected);
    fields.layout.value = adaptive || fixed ? activity : view.selected;
    fields.layout.parentElement.hidden = !adaptive;
    custom.hidden = fixed;
    const both = draft.portrait.selected === 'compact' && draft.landscape.selected === 'compact';
    fields.both.disabled = both;
    fields.both.textContent = both ? 'Compact selected for both orientations' : 'Use Compact in both orientations';
    pane.querySelector('.he-intro').textContent = view.selected === 'classic' ? 'Keep the original tabs, map controls and Auto modes on screen.' :
      fixed ? (both ? 'Tap Save HUD to apply both layouts. ' : 'Portrait and landscape save separately. ') +
        (mode === 'landscape' ? 'Menu and Travel sit beside the minimap. ' : 'Menu sits beside your health bar. ') +
        'Open More for goals, buffs, the log and XP.' :
      adaptive ? 'Follows combat, bosses, gathering and exploration. After 20 seconds of automatic work, AFK training takes over. After 30 quiet seconds, Minimalist does.' :
      hints[view.selected];
    for (const b of pane.querySelectorAll('[data-view]')) b.setAttribute('aria-pressed', String(mode === b.dataset.view));
    fields.clear.textContent = 'Reset ' + mode;
    paint();
  }
  for (const b of pane.querySelectorAll('[data-view]')) b.onclick = () => { mode = b.dataset.view; show(); };
  fields.selected.onchange = () => { current().selected = fields.selected.value; show(); };
  fields.both.onclick = () => {
    // Only the choice changes. Leave personalised layouts and touch
    // positions intact for a player who wants to switch back.
    draft.portrait.selected = draft.landscape.selected = 'compact';
    show();
    fields.save.focus({ preventScroll: true });
    fields.save.scrollIntoView?.({ block: 'nearest' });
  };
  fields.layout.onchange = fields.part.onchange = paint;
  fields.hand.onchange = () => { current().hand = fields.hand.value; paint(); };
  fields.visible.onchange = () => { selection().visible = fields.visible.checked; paint(); };
  for (const name of ['size', 'opacity', 'x', 'y']) fields[name].oninput = () => {
    selection()[name] = fields[name].valueAsNumber;
    paint();
  };
  fields.home.onclick = () => { selection().x = selection().y = null; paint(); };
  fields.reset.onclick = () => { current().layouts[fields.layout.value] = layout(fields.layout.value); paint(); };
  fields.clear.onclick = () => { draft[mode] = hudPreferences()[mode]; show(); };
  fields.save.onclick = save;
  fields.touch.onclick = () => {
    // Don't lose uncommitted edits when continuing into the thumb controls.
    save();
    controls();
  };
  for (const button of pins) {
    let drag;
    const select = () => { fields.part.value = button.dataset.part; paint(); };
    button.onclick = select;
    button.onpointerdown = e => {
      if (!e.isPrimary || e.button !== 0) return;
      select();
      drag = { id: e.pointerId, r: preview.getBoundingClientRect() };
      button.setPointerCapture(e.pointerId);
    };
    button.onpointermove = e => {
      if (drag?.id !== e.pointerId) return;
      const { r } = drag;
      selection().x = clamp(Math.round(100 * (e.clientX - r.left) / r.width), 0, 100);
      selection().y = clamp(Math.round(100 * (e.clientY - r.top) / r.height), 0, 100);
      paint();
    };
    button.onlostpointercapture = button.onpointercancel = button.onpointerup = () => { drag = null; };
  }
  show();
}
