// The desktop layout is local to this browser. Coordinates are fractions of
// the space left after the component itself, including the minimap's dock.
import { TICK_MS } from '../config.js';
import { activeEffects } from '../game/statsheet.js';
import { DOT_KINDS } from '../data/bossAbilities.js';

const QUERY = '(min-width: 541px) and (hover: hover) and (pointer: fine)';
const KEY = 'singaporescape:desktop-hud:1:';
const PRESETS = {
  explore: ['Exploration', 100, 100, 100],
  combat: ['Combat', 105, 90, 100],
  life: ['Life skills', 95, 90, 90],
};
const PIECES = {
  'centre-hud': 'Action bar',
  'minimap-panel': 'Minimap & travel',
  'quest-tracker': 'Objectives',
  chatbox: 'Activity log',
  'boss-bar': 'Target',
  'desk-effects': 'Buffs & debuffs',
};
const clamp = (n, lo, hi) => Math.min(Math.max(lo, hi), Math.max(lo, n));
const range = (n, fallback, min = 75) => Number.isFinite(n) ? clamp(n, min, min === 50 ? 100 : 150) : fallback;
const bucket = () => innerWidth < 1280 || innerHeight < 760 ? 'Laptop'
  : innerWidth / innerHeight > 2.05 ? 'Ultrawide'
  : innerWidth >= 1900 && innerHeight >= 1000 ? 'Large' : 'Desktop';

function readLayout(size) {
  let data;
  try { data = JSON.parse(localStorage.getItem(KEY + size)); } catch { /* Defaults on first use. */ }
  const profiles = {};
  for (const [key, [, scale, map, opacity]] of Object.entries(PRESETS)) {
    const raw = data?.profiles?.[key], anchors = {};
    for (const id of Object.keys(PIECES)) {
      const point = raw?.anchors?.[id];
      if (Number.isFinite(point?.x) && Number.isFinite(point?.y)) anchors[id] = { x: clamp(point.x, 0, 1), y: clamp(point.y, 0, 1) };
    }
    profiles[key] = {
      scale: range(raw?.scale, scale), map: range(raw?.map, map), opacity: range(raw?.opacity, opacity, 50),
      compact: raw?.compact ?? key === 'life', anchors,
    };
  }
  return { selected: Object.hasOwn(PRESETS, data?.selected) ? data.selected : 'explore', profiles };
}

const clock = ms => {
  if (ms == null) return 'On';
  const seconds = Math.ceil(ms / 1000);
  return seconds < 60 ? seconds + 's' : Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0');
};

// Positive effects come from the same snapshot as Stats. Damage over time,
// stun and roots use remaining simulation ticks, including during catch-up.
function effectStrip(game, root) {
  const el = document.createElement('div');
  el.id = 'desk-effects';
  el.hidden = true;
  root.appendChild(el);
  const groups = ['Debuffs', 'Buffs'].map(name => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'desk-' + name.toLowerCase();
    btn.hidden = true;
    btn.innerHTML = '<strong></strong><span></span><small></small>';
    btn.firstChild.textContent = name;
    btn.setAttribute('aria-expanded', 'false');
    btn.addEventListener('click', () => {
      btn.setAttribute('aria-expanded', String(btn.getAttribute('aria-expanded') !== 'true'));
    });
    el.appendChild(btn);
    return btn;
  });

  function update(btn, rows) {
    if (!rows.length) {
      if (!btn.hidden) { btn.hidden = true; btn.setAttribute('aria-expanded', 'false'); }
      return;
    }
    rows.sort((a, b) => (a.left ?? Infinity) - (b.left ?? Infinity));
    const labels = rows.map(row => row.name + ' · ' + clock(row.left));
    const key = labels.join('\n');
    if (!btn.hidden && btn.lastChild.textContent === key) return;
    btn.hidden = false;
    btn.children[1].textContent = labels[0] + (rows.length > 1 ? '  +' + (rows.length - 1) : '');
    btn.lastChild.textContent = key;
    btn.title = rows.map((r, i) => labels[i] + (r.detail ? ' — ' + r.detail : '')).join('\n');
  }

  return () => {
    if (game.photoMode || !game.player?.alive || game.story?.scene?.paused) { el.hidden = true; return; }
    const bad = [];
    const dot = game.playerDot;
    if (dot?.ticks > 0) {
      const tag = DOT_KINDS[dot.kind]?.name || 'Damage';
      bad.push({ name: tag[0].toUpperCase() + tag.slice(1), left: dot.ticks * TICK_MS, detail: dot.from });
    }
    if (game.playerRoot > 0) bad.push({ name: 'Rooted', left: game.playerRoot * TICK_MS });
    if (game.playerStun > 0) bad.push({ name: 'Stunned', left: game.playerStun * TICK_MS });
    const good = activeEffects(game).filter(r => !r.off && (r.left > 0 || r.kind === 'blessing'));
    update(groups[0], bad);
    update(groups[1], good);
    const hidden = !good.length && !bad.length;
    if (el.hidden !== hidden) el.hidden = hidden;
  };
}

const GAP = 8;
const hits = (a, b) => a.x < b.x + b.w + GAP && b.x < a.x + a.w + GAP && a.y < b.y + b.h + GAP && b.y < a.y + a.h + GAP;
const bounds = (x, y, w, h) => ({ x: clamp(x, GAP, innerWidth - GAP - w), y: clamp(y, GAP, innerHeight - GAP - h), w, h });
function freeSpot(box, occupied) {
  if (!occupied.some(b => hits(box, b))) return box;
  const xs = [box.x, GAP, innerWidth - box.w - GAP], ys = [box.y, GAP, innerHeight - box.h - GAP];
  for (const b of occupied) {
    xs.push(b.x - box.w - GAP, b.x + b.w + GAP);
    ys.push(b.y - box.h - GAP, b.y + b.h + GAP);
  }
  let best = box, score = Infinity;
  for (const x of xs) for (const y of ys) {
    const dist = (x - box.x) ** 2 + (y - box.y) ** 2;
    if (dist >= score || x < GAP || y < GAP || x + box.w + GAP > innerWidth || y + box.h + GAP > innerHeight) continue;
    const rect = { x, y, w: box.w, h: box.h };
    if (occupied.some(b => hits(rect, b))) continue;
    best = rect;
    score = dist;
  }
  return best;
}

function boxOf(el) {
  if (!el || el.hidden) return null;
  const r = el.getBoundingClientRect();
  if (!r.width || !r.height) return null;
  if (el.id === 'minimap-panel') {
    const d = el.querySelector(el.classList.contains('collapsed') ? '#region-label' : '#minimap-dock')?.getBoundingClientRect();
    if (d?.width && d.height) {
      const x = Math.min(r.left, d.left), y = Math.min(r.top, d.top);
      return { x, y, w: Math.max(r.right, d.right) - x, h: Math.max(r.bottom, d.bottom) - y };
    }
  }
  return { x: r.left, y: r.top, w: r.width, h: r.height };
}

export function installDeskLayout(ui) {
  const root = document.getElementById('game-root'), media = window.matchMedia(QUERY);
  if (!root) return;
  const effects = effectStrip(ui.game, root);
  const pieces = Object.keys(PIECES).map(id => document.getElementById(id)).filter(Boolean);
  let size = bucket(), state = readLayout(size), editor = null, queued = false;
  const panel = document.getElementById('sidepanel');
  const current = () => state.profiles[state.selected];

  function draw() {
    queued = false;
    if (!media.matches) return;
    const p = current(), boxes = {};
    // Read all the geometry together. No measurements run on game frames.
    const protectedBoxes = [panel, document.getElementById('desk-stats-pin'), document.getElementById('wave-hud')]
      .map(boxOf).filter(Boolean);
    const moving = [];
    for (const el of pieces) {
      const id = el.id, rect = boxOf(el);
      if (!rect) continue;
      const zoom = el.currentCSSZoom || parseFloat(getComputedStyle(el).zoom) || 1;
      rect.x -= +(el.dataset.deskX || 0) * zoom;
      rect.y -= +(el.dataset.deskY || 0) * zoom;
      const pos = p.anchors[id];
      if (pos || id === 'desk-effects' || el.style.getPropertyValue('--desk-size')) moving.push({ id, el, rect, pos, zoom });
      else {
        boxes[id] = rect;
        protectedBoxes.push(rect);
      }
    }
    for (const { id, el, rect, pos, zoom } of moving) {
      const x = pos ? pos.x * (innerWidth - rect.w) : rect.x;
      const y = pos ? pos.y * (innerHeight - rect.h) : rect.y;
      const box = freeSpot(bounds(x, y, rect.w, rect.h), protectedBoxes);
      boxes[id] = box;
      protectedBoxes.push(box);
      const dx = (box.x - rect.x) / zoom, dy = (box.y - rect.y) / zoom;
      el.dataset.deskX = String(dx);
      el.dataset.deskY = String(dy);
      el.style.setProperty('--desk-dx', dx + 'px');
      el.style.setProperty('--desk-dy', dy + 'px');
    }
    editor?.paint(boxes);
  }
  function schedule() {
    if (!queued && media.matches) { queued = true; requestAnimationFrame(draw); }
  }
  function apply() {
    const p = current();
    root.classList.toggle('desk-compact', media.matches && p.compact);
    for (const el of pieces) {
      const id = el.id, scale = id === 'minimap-panel' ? p.map : p.scale;
      for (const name of ['--desk-dx', '--desk-dy', '--desk-size', '--desk-opacity']) el.style.removeProperty(name);
      delete el.dataset.deskX;
      delete el.dataset.deskY;
      if (!media.matches) continue;
      if (scale !== 100) el.style.setProperty('--desk-size', scale / 100);
      if (p.opacity !== 100 && id !== 'boss-bar' && id !== 'desk-effects') el.style.setProperty('--desk-opacity', p.opacity / 100);
    }
    schedule();
    ui.lane?.placeSoon?.();
  }
  if (typeof ResizeObserver === 'function') {
    const resize = new ResizeObserver(schedule);
    for (const el of [...pieces, panel, document.getElementById('minimap-dock')]) if (el) resize.observe(el);
  }
  function screenChanged() {
    const next = bucket();
    if (!media.matches || size !== next) {
      editor?.cancel();
      size = next;
      state = readLayout(size);
    }
    apply();
  }
  media.addEventListener('change', screenChanged);
  window.addEventListener('resize', screenChanged);
  ui.game.bus.on('tick', () => {
    if (media.matches && !document.hidden && document.hasFocus()) effects();
  });
  ui.openDeskLayout = () => {
    if (!media.matches || editor) return;
    const original = JSON.stringify(state);
    editor = makeEditor(size, state, apply, saved => {
      editor = null;
      if (saved) {
        try { localStorage.setItem(KEY + size, JSON.stringify(state)); }
        catch { ui.game.msg('Your HUD changes will last for this visit. Browser storage is unavailable.', 'system'); }
      } else state = JSON.parse(original);
      apply();
    });
    apply();
  };
  apply();
}

// The transparent dialog keeps play controls inert without reparenting or
// cloning them. A missing target can still be positioned using its guide.
function makeEditor(size, state, apply, finish) {
  const dialog = document.createElement('dialog');
  dialog.id = 'desk-arrange';
  dialog.setAttribute('aria-labelledby', 'desk-arrange-title');
  dialog.innerHTML = `<section>
    <header><h2 id="desk-arrange-title">HUD layout</h2><small>${size}</small>
      <button data-move type="button">Move tools</button></header>
    <label>Preset<select aria-label="HUD preset">${Object.entries(PRESETS).map(([v, a]) => '<option value="' + v + '">' + a[0] + '</option>').join('')}</select></label>
    ${Object.entries({ scale: 'HUD size', map: 'Map size', opacity: 'Opacity' }).map(([key, name]) =>
      '<label>' + name + '<input data-range="' + key + '" type="range" step="5" min="' + (key === 'opacity' ? 50 : 75) + '" max="' + (key === 'opacity' ? 100 : 150) + '"><output></output></label>').join('')}
    <label class="desk-check"><input type="checkbox"> Compact spacing</label>
    <p>Drag a frame or focus it and use the arrow keys. Hold Shift for larger steps. Dashed frames mark hidden panels.</p>
    <footer><button data-reset>Reset preset</button><button data-cancel>Cancel</button><button data-save>Save</button></footer>
  </section>`;
  document.body.appendChild(dialog);
  const find = s => dialog.querySelector(s);
  const profile = find('select'), compact = find('[type=checkbox]'), sliders = dialog.querySelectorAll('[data-range]');
  const current = () => state.profiles[state.selected];
  const sync = () => {
    profile.value = state.selected;
    compact.checked = current().compact;
    for (const input of sliders) {
      input.value = current()[input.dataset.range];
      input.nextElementSibling.value = input.value + '%';
    }
    apply();
  };
  profile.onchange = () => { state.selected = profile.value; sync(); };
  compact.onchange = () => { current().compact = compact.checked; apply(); };
  for (const input of sliders) input.oninput = () => {
    current()[input.dataset.range] = Number(input.value);
    input.nextElementSibling.value = input.value + '%';
    apply();
  };
  find('[data-move]').onclick = () => dialog.classList.toggle('tools-right');
  find('[data-reset]').onclick = () => {
    const [, scale, map, opacity] = PRESETS[state.selected];
    state.profiles[state.selected] = { scale, map, opacity, compact: state.selected === 'life', anchors: {} };
    sync();
  };
  const close = save => {
    dialog.close();
    dialog.remove();
    finish(save);
  };
  find('[data-cancel]').onclick = () => close(false);
  find('[data-save]').onclick = () => close(true);
  dialog.oncancel = e => { e.preventDefault(); close(false); };
  dialog.onkeydown = e => e.stopPropagation();

  const guides = new Map();
  let drag;
  for (const [id, name] of Object.entries(PIECES)) {
    const handle = dialog.appendChild(document.createElement('button'));
    handle.className = 'desk-handle';
    handle.title = 'Move ' + name;
    handle.innerHTML = '<span>✥ ' + name + '</span>';
    const move = (x, y, w, h) => {
      current().anchors[id] = { x: clamp(x / Math.max(1, innerWidth - w), 0, 1), y: clamp(y / Math.max(1, innerHeight - h), 0, 1) };
      apply();
    };
    handle.onpointerdown = e => {
      if (e.button !== 0 || drag) return;
      handle.setPointerCapture(e.pointerId);
      const r = handle.getBoundingClientRect();
      drag = { handle, pointer: e.pointerId, dx: e.clientX - r.left, dy: e.clientY - r.top, w: r.width, h: r.height };
    };
    handle.onpointermove = e => {
      if (drag?.pointer !== e.pointerId || drag.handle !== handle) return;
      handle.style.left = clamp(e.clientX - drag.dx, GAP, innerWidth - drag.w - GAP) + 'px';
      handle.style.top = clamp(e.clientY - drag.dy, GAP, innerHeight - drag.h - GAP) + 'px';
    };
    handle.onpointerup = e => {
      if (drag?.pointer !== e.pointerId || drag.handle !== handle) return;
      const { dx, dy, w, h } = drag;
      drag = null;
      move(e.clientX - dx, e.clientY - dy, w, h);
    };
    handle.onlostpointercapture = () => { if (drag?.handle === handle) { drag = null; apply(); } };
    handle.onkeydown = e => {
      const step = e.shiftKey ? 24 : 4;
      const delta = { ArrowUp: [0, -step], ArrowDown: [0, step], ArrowLeft: [-step, 0], ArrowRight: [step, 0] }[e.key];
      if (!delta) return;
      e.preventDefault();
      const r = handle.getBoundingClientRect();
      move(r.left + delta[0], r.top + delta[1], r.width, r.height);
    };
    guides.set(id, handle);
  }
  dialog.showModal();
  sync();
  profile.focus();
  return {
    cancel: () => close(false),
    paint(boxes) {
      for (const [id, handle] of guides) {
        if (drag?.handle === handle) continue;
        const pos = current().anchors[id];
        const w = id === 'boss-bar' ? Math.min(410, innerWidth * .44) : 195;
        const h = id === 'boss-bar' ? 94 : 54;
        const anchor = id === 'boss-bar' ? [.5, .025] : id === 'desk-effects' ? [.012, .46] : [.012, .17];
        const r = boxes[id] || bounds((pos?.x ?? anchor[0]) * (innerWidth - w), (pos?.y ?? anchor[1]) * (innerHeight - h), w, h);
        handle.classList.toggle('placeholder', !boxes[id]);
        Object.assign(handle.style, { left: r.x + 'px', top: r.y + 'px', width: r.w + 'px', height: r.h + 'px' });
      }
    },
  };
}
