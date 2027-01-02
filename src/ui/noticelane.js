// The notification lane: one place for every short note (banners, first-time
// tips, world events, rare drops), so they never stack over the middle of the
// screen. On a desktop it hangs under the region name at the top centre; on a
// phone it sits top-left under the objectives, beside the minimap. The queue
// itself is in notices.js; this draws it. Headless (the tests) it keeps the
// queue and draws nothing.
import { requestGameFrame, setGameTimeout, clearGameTimer, gameNow } from '../core/loop-controller.js';
import { NoticeQueue } from './notices.js';
import { glyphArtHTML, playIconHTML } from '../render/icons.js';
import { loadCutoutPortraits } from '../render/worldcutout.js';
import { motionOff, bump } from './motion.js';

// Compact lane: one line on screen at a time. While others wait behind it the
// one showing moves on after LANE_CYCLE_MS, so they take turns; the "+N"
// button opens the waiting ones as a short list (tap one to put it away), and
// the list folds again by itself after LANE_LIST_MS.
export const LANE_SHOWN = 1;
export const LANE_CYCLE_MS = 2600;
export const LANE_LIST_MS = 8000;

/** How long a showing card stays up: its own time, but no more than the cycle
 *  while others wait (tips, which need reading, keep theirs). Pure, for the tests. */
export function laneTtl(item, waiting) {
  if (!waiting || item.kind === 'tip' || item.kind === 'arrival') return item.ttl;
  return Math.min(item.ttl, item.kind === 'celebration' || item.kind === 'boss-warning' ? 4300 : LANE_CYCLE_MS);
}

// A ResizeObserver reports a newly observed element once, at the browser's
// next rendering step: after style and layout, before paint, the one moment
// reading boxes costs nothing. Observing the root element (always laid out,
// never 0 x 0) afresh each time turns that into "call me after the next layout".
// It is made as this module loads, before the HUD makes its own observers:
// observers are called in the order they were made, so these reads come
// before any other observer's callback changes the page in the same round
// (the boss bar and the dock set CSS variables when they resize).
let layoutRO = typeof ResizeObserver === 'function' ? new ResizeObserver(runLayoutJobs) : null;
let layoutJobs = [], layoutRunning = false, layoutTimer = 0;
function runLayoutJobs() {
  layoutRO.disconnect();
  clearGameTimer(layoutTimer);
  const jobs = layoutJobs;
  layoutJobs = [];
  layoutRunning = true;
  // Every job reads first; one that has the page to change returns that as a
  // function, run once all of them have read. One job's change (the lane's
  // new place) made the next job's reads (the touch HUD's boxes, overheadhud.js)
  // lay out and restyle the page again, mid-frame.
  const writes = [];
  for (const f of jobs) {
    try { const write = f(); if (typeof write === 'function') writes.push(write); } catch (err) { console.error('Error after layout:', err); }
  }
  for (const f of writes) { try { f(); } catch (err) { console.error('Error after layout:', err); } }
  layoutRunning = false;
  // Asked again meanwhile: wait for the next frame (observing inside the
  // observer's own callback would only be reported as a loop it can't finish).
  if (layoutJobs.length) requestGameFrame(armLayout);
}
function armLayout() {
  layoutRO.observe(document.documentElement);
  // A browser that never answered would leave the lane where it was for good:
  // after a second the jobs run anyway, as they used to (measuring there and then).
  clearGameTimer(layoutTimer);
  layoutTimer = setGameTimeout(() => { if (layoutJobs.length && !layoutRunning) runLayoutJobs(); }, 1000);
  layoutTimer?.unref?.();   // (headless, the tests: never keeps Node waiting)
}
/** Run `fn` after the browser's next layout. False when there is no
 *  ResizeObserver (headless, very old browsers): the caller falls back.
 *  `fn` should only read the page; it may return a function that changes it,
 *  which runs after every job waiting has read. */
export function afterLayout(fn) {
  if (typeof ResizeObserver !== 'function' || typeof document === 'undefined' || !document.documentElement) return false;
  layoutRO ||= new ResizeObserver(runLayoutJobs);
  layoutJobs.push(fn);
  if (layoutJobs.length === 1 && !layoutRunning) armLayout();
  return true;
}

export class NoticeLane {
  constructor(ui) {
    this.ui = ui;
    this.queue = new NoticeQueue({ max: LANE_SHOWN });
    this.listOpen = false;
    this._listAt = 0;
    this.el = null;
    this._timer = 0;
    this._sig = '';
    this._pausedAt = null;
  }

  /** Show a note. `n`: { html (or plain `text`), kind ('banner' | 'tip' | 'note'),
   *  tag, key, ttl, priority, icon (the painted chip: an assets/icons name) }.
   *  A note with no words and no picture is not shown (null): one pushed as
   *  { text } without html once drew as an empty pill with only its "+3". */
  push(n) {
    const html = noticeHTML(n);
    if (!html) return null;
    if (n.tag === 'golden-hours' && (this.ui?._battleCardFoe || this.ui?._combatHud)) {
      this.ui.game.msg(wordsOf(html), 'system');
      return null;
    }
    const item = this.queue.push({ ...n, html }, this.clock());
    if (n.icon) item.icon = n.icon;
    this.ui?.phoneDock?.note(item, wordsOf(html.replace(ACT_BUTTON, '')));
    this.renderSoon();
    return item;
  }

  /** Draw on the next frame, once, however many notes came in this tick: each
   *  draw measures the page (place), and a tick that pushed several (a big
   *  batch opening unlocks, a boss kill) forced a layout for every one. */
  renderSoon() {
    if (typeof requestAnimationFrame !== 'function') { this.render(); return; }
    if (this._renderQueued) return;
    this._renderQueued = true;
    requestGameFrame(() => { this._renderQueued = false; this.render(); });
  }

  has(kind) { return this.queue.has(kind); }

  // A bonus can already be on screen when a monster is selected. Move its
  // text to the log once. Leave combat, drops and actionable notices alone.
  onEngage() {
    for (const item of this.queue.items) {
      if (item.tag === 'golden-hours') this.ui.game.msg(wordsOf(item.html), 'system');
    }
    if (this.queue.dismissTag('golden-hours', this.clock())) this.renderSoon();
  }
  setWarning(active) {
    if (active && this.ui?._touchLayout?.matches) this.listOpen = false;
    if (this.queue.setWarning(active, this.clock())) this.renderSoon();
  }
  clock() { return this._pausedAt ?? gameNow(); }
  dismiss(id) { if (this.queue.dismiss(id, this.clock())) this.render(); }
  dismissTag(tag) { if (this.queue.dismissTag(tag, this.clock())) this.render(); }
  dismissKind(kind) { if (this.queue.dismissKind(kind, this.clock())) this.render(); }

  _root() {
    if (this.el || typeof document === 'undefined' || !document.body) return this.el;
    const el = document.createElement('div');
    el.id = 'notice-lane';
    el.setAttribute('aria-live', 'polite');
    // A tap on a card puts it away; the tip's own buttons do their own thing.
    el.addEventListener('click', (e) => {
      if (e.target.closest?.('.nl-more')) {   // "+N": open or fold the waiting list
        this.listOpen = !this.listOpen; this._listAt = gameNow(); this._sig = ''; this.render();
        return;
      }
      const card = e.target.closest?.('.nl-card');
      if (!card) return;
      const act = e.target.closest?.('[data-act]')?.dataset.act;
      if (act === 'notips') this.ui.tipsOff?.();
      else if (act) this.ui.noticeAct?.(act);   // a note's own button ("Wear it": whatnextui.js)
      this.dismiss(Number(card.dataset.id));
    });
    (document.getElementById('game-root') || document.body).appendChild(el);
    this.el = el;
    if (typeof window !== 'undefined') window.addEventListener?.('resize', () => this.placeSoon());
    return el;
  }

  render() {
    clearGameTimer(this._timer);
    this._timer = 0;
    const t = this.clock();
    this.queue.tick(t);
    const el = this._root();
    if (!el) return;
    const shown = this.queue.visible();
    const queued = this.queue.queued();
    const waiting = queued.length;
    this.ui?.phoneField?.notices(shown.length + waiting);
    for (const x of shown) {
      x.readTime ??= x.ttl;
      x.ttl = laneTtl({ kind: x.kind, ttl: x.readTime }, waiting);
    }
    if (!waiting || t - this._listAt > LANE_LIST_MS) this.listOpen = false;
    const sig = shown.map((x) => `${x.id}:${x.count}:${x.html.length}`).join('|') + `#${queued.map((x) => x.id).join(',')}${this.listOpen ? '+' : ''}`;
    if (sig !== this._sig) {
      this._sig = sig;
      const was = new Map([...el.querySelectorAll(':scope > .nl-card:not(.nl-leaving)')].map((c) => [c.dataset.id, c]));
      el.innerHTML = shown.map((x) => cardHTML(x, waiting)).join('')
        + (this.listOpen ? `<div class="nl-list">${queued.map((x) => cardHTML(x, 0, true)).join('')}</div>` : '');
      loadCutoutPortraits(el);
      this._settle(el, was);
    }
    el.classList.toggle('listing', this.listOpen);
    el.classList.toggle('empty', !shown.length);
    this.placeSoon();   // measured once the browser has laid out these changes (still before it paints)
    let next = this.queue.nextExpiry();
    if (this.listOpen) next = Math.min(next ?? Infinity, this._listAt + LANE_LIST_MS + 10);
    if (next === Infinity) next = null;
    if (this._pausedAt == null && next != null && typeof setTimeout === 'function') {
      this._timer = setGameTimeout(() => this.render(), Math.max(50, next - t + 20));
    }
  }

  /** After a redraw: a card that was already up stays still (only a new
   *  count gives a hop) rather than dropping in again, and one that went
   *  fades up and away where it stood while the next settles in. */
  _settle(el, was) {
    if (motionOff(this.ui?.game)) return;
    for (const c of el.querySelectorAll(':scope > .nl-card')) {
      const old = was.get(c.dataset.id);
      if (!old) continue;
      was.delete(c.dataset.id);
      c.classList.add('nl-kept');
      const n = c.querySelector('.nl-count');
      if (n && n.textContent !== old.querySelector('.nl-count')?.textContent) bump(n, 'ui-bump-big', this.ui?.game);
    }
    // Phones have room for just the incoming card. Avoid drawing the
    // departing copy over it when the queue is busy or a warning takes over.
    if (this.ui?._touchLayout?.matches || document.getElementById('game-root')?.classList.contains('world-3d')) return;
    for (const old of was.values()) {
      old.classList.add('nl-leaving');
      old.setAttribute('aria-hidden', 'true');
      el.appendChild(old);
      const done = () => old.remove();
      old.addEventListener('animationend', done, { once: true });
      setGameTimeout(done, 400);
    }
  }

  /** Each tick: place() once the browser has laid the page out, not mid-tick.
   *  Measuring the strip straight after the frame's other DOM changes forced a
   *  layout of the whole page just for these few boxes (even at the start of
   *  the next frame: the HUD's queued redraws run first). A ResizeObserver
   *  answers after the browser's own layout, when reading them is nearly free,
   *  and before that frame is painted, so the lane still moves in time. */
  placeSoon() {
    if (this._placeQueued) return;
    if (afterLayout(() => { this._placeQueued = false; return this.place(true); })) { this._placeQueued = true; return; }
    if (typeof requestAnimationFrame !== 'function') { this.place(); return; }
    this._placeQueued = true;
    requestGameFrame(() => { this._placeQueued = false; this.place(); });
  }

  /** Keep the lane in its spot as the strip above it changes. With `defer`
   *  (after layout, beside other readers: afterLayout) it only measures, and
   *  returns the changes to make once they all have. */
  place(defer = false) {
    const el = this.el;
    if (!el || typeof window === 'undefined') return;
    if (!this.queue.items.length) {
      const clear = () => { this._pausedAt = null; el.classList.remove('covered'); };
      if (defer) return clear;
      return clear();
    }
    // The phone's Updates sheet provides its own scrollable space. Do
    // not stall queue timers because the normal floating lane is folded.
    if (this.ui?.phoneField?.storesNotices()) {
      const place = () => this._putLane(el, { stored: true });
      if (defer) return place;
      return place();
    }
    const b = liveBoxes(), { innerWidth: vw, innerHeight: vh } = window;
    // On a large screen the HUD scales up as a set (--hud-z, hud-panels.css):
    // the lane widens with its cards, which zoom by the same factor.
    const hudZ = parseFloat(getComputedStyle(el).getPropertyValue('--hud-z')) || 1;
    const spatial = document.getElementById('game-root')?.classList.contains('world-3d');
    const preferred = placeLane(b, vw, laneMode(), hudZ, spatial);
    const at = fitLane(b, vw, vh, preferred, Math.max(42, el.offsetHeight));
    if (defer) return () => this._putLane(el, at);
    this._putLane(el, at);
  }

  /** Move the lane to `at` (from fitLane), or cover it when there's no room. */
  _putLane(el, at) {
    if (!at) {
      if (this.listOpen) { this.listOpen = false; this.render(); }
      if (this._pausedAt == null) this._pausedAt = gameNow();
      clearGameTimer(this._timer);
      el.classList.add('covered');
      return;
    }
    if (this._pausedAt != null) {
      const elapsed = gameNow() - this._pausedAt;
      for (const item of this.queue.visible()) item.shownAt += elapsed;
      this._pausedAt = null;
      el.classList.remove('covered');
      this.renderSoon();
    }
    if (at.stored) {
      // Sizing belongs to the open sheet. Inline coordinates from the
      // floating lane otherwise override its width on a second visit.
      if (el._at) {
        for (const key of ['width', 'top', 'left']) el.style.removeProperty(key);
        el._at = null;
      }
      return;
    }
    const key = `${at.top}|${at.left}|${at.width}`;
    if (el._at === key) return;
    el._at = key;
    el.style.top = `${at.top}px`;
    el.style.left = `${at.left}px`;
    el.style.width = `${at.width}px`;
  }
}

const ACT_BUTTON = /<button[^>]*class="[^"]*\bnl-act\b[^"]*"[^>]*>[\s\S]*?<\/button>/g;
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const wordsOf = (html) => html.replace(/<[^>]*>/g, ' ').replace(/&nbsp;|&#160;/g, ' ').replace(/\s+/g, ' ').trim();

/** A note's words as HTML: its `html`, else its plain `text` escaped; '' when
 *  it has neither words nor a picture to show. Pure, for the tests. */
export function noticeHTML(n) {
  const html = n?.html != null && n.html !== '' ? String(n.html) : n?.text != null ? esc(n.text) : '';
  return wordsOf(html) || /<(img|svg)\b/i.test(html) ? html : '';
}

// The painted chip at the start of a card (the cream cards of December 2026):
// the note's own `icon`, else one for its source (by key), else for its title.
// Level-ups, awards and tips bring their own picture, as does a note that
// starts with one (a world event's medallion).
const CHIP_BY_KEY = [
  [/^unlock:/, 'ui-skill_unlock'], [/^bosslesson:/, 'ui-attack'], [/^bossalert:/, 'ui-target'],
  [/^bosszone:/, 'ui-monster-journal'], [/^resume-task/, 'ui-objective'], [/^(wear:|equipbest)/, 'tab-equipment'],
  [/^depth-paused/, 'ui-settings'],
];
const CHIP_BY_TITLE = [
  [/you are dead/i, 'ui-grave'], [/^(Wave |The shrine)/, 'ui-endless-gate'], [/^Golden hours/, 'ui-day'],
  [/^Night hunt/, 'ui-night'], [/^(Slayer task|Task complete)/, 'ui-attack'], [/^Quest /, 'tab-quests'],
  [/^(Treasure|Casket|Bounty|Daily)/, 'ui-daily'],
];
export function chipIcon(x) {
  if (x.icon) return x.icon;
  if (x.kind === 'tip' || x.kind === 'celebration') return null;
  const key = String(x.key || '');
  for (const [re, icon] of CHIP_BY_KEY) if (re.test(key)) return icon;
  if (/^\s*(<span[^>]*>\s*)*<(img|svg)\b/i.test(x.html)) return null;
  const title = wordsOf(x.html);
  for (const [re, icon] of CHIP_BY_TITLE) if (re.test(title)) return icon;
  return x.kind === 'banner' ? 'tab-achievements' : 'ui-report';
}
const chipHTML = (x) => {
  const icon = chipIcon(x);
  return icon ? `<span class="nl-chip" aria-hidden="true">${playIconHTML(icon, 20)}</span>` : '';
};

export function cardHTML(x, waiting = 0, mini = false) {
  const n = x.count > 1 ? `<span class="nl-count">&times;${x.count}</span>` : '';
  // The "+N" button rides on the showing card's line, so the lane stays one line tall.
  const more = waiting ? `<button type="button" class="nl-more" aria-label="${waiting} more ${waiting === 1 ? 'notice' : 'notices'}">+${waiting}</button>` : '';
  if (mini) return `<div class="nl-card nl-mini nl-${x.kind}" data-id="${x.id}" role="status"><div class="nl-text">${x.html}</div>${n}</div>`;
  if (x.kind === 'tip') {
    return `<div class="nl-card nl-tip" data-id="${x.id}" role="status"><span class="nl-ic" aria-hidden="true">&#128161;</span>`
      + `<div class="nl-text">${x.html}</div>`
      + '<button type="button" class="nl-notips" data-act="notips">Don\'t show tips</button>'
      + `${more}<button type="button" class="nl-x close-x" aria-label="Dismiss">${glyphArtHTML('ui-close', '&#10005;', 26, 'x-art')}</button></div>`;
  }
  if (x.kind === 'celebration') {
    return `<div class="nl-card nl-celebration" data-id="${x.id}" role="status">${x.html}${n}${more}</div>`;
  }
  // A note's own button ("Wear it") sits outside the words, so it stays in
  // view when the words are cut to one line.
  const acts = [];
  const words = x.html.replace(ACT_BUTTON, (b) => { acts.push(b); return ''; });
  return `<div class="nl-card nl-${x.kind}" data-id="${x.id}" role="status">${chipHTML(x)}<div class="nl-text">${words}</div>${acts.join('')}${n}${more}</div>`;
}

/** Which layout the lane follows: 'phone' (narrow, upright), 'flat' (a phone
 *  on its side) or 'desk'. */
export function laneMode() {
  if (typeof window === 'undefined') return 'desk';
  const flat = typeof matchMedia === 'function' && matchMedia('(pointer: coarse) and (max-height: 500px) and (orientation: landscape)').matches;
  if (flat) return 'flat';
  if (window.innerWidth <= 600) return 'phone';
  return 'desk';
}

const IDS = ['region-label', 'quest-tracker', 'boss-bar', 'wave-hud', 'minimap-panel', 'minimap-dock',
  'hp-bar', 'sidepanel', 'quickbar', 'quick-slot', 'combat-resources', 'adrenaline', 'xp-hud', 'joystick', 'ability-bar',
  'attack-btn', 'interact-btn', 'auto-seg', 'auto-pause', 'chatbox'];
const TOUCH_IDS = IDS.concat('phone-mode', 'phone-route', 'phone-pocket', 'hud-abilities', 'target-btn', 'step-btn', 'aim-cancel', 'life-actions', 'hud-supplies');

/** Reserve the sheet's destination as soon as it starts opening. Its painted
 *  bounds slide and briefly overshoot, independently of layout. */
export function sheetBounds(panel) {
  const live = panel.getBoundingClientRect();
  if (panel.classList.contains('collapsed')) return live;
  const parent = panel.offsetParent?.getBoundingClientRect();
  const x = (parent?.left ?? 0) + panel.offsetLeft, y = (parent?.top ?? 0) + panel.offsetTop;
  const width = panel.offsetWidth, height = panel.offsetHeight;
  const left = Math.min(live.left, x - width * .02), top = Math.min(live.top, y - height * .02);
  const right = Math.max(live.right, x + width * 1.02), bottom = Math.max(live.bottom, y + height * 1.02);
  return { left, top, right, bottom, width: right - left, height: bottom - top };
}

/** The on-screen boxes the lane steers round, by id (missing when hidden). */
function liveBoxes() {
  const out = {};
  const root = document.getElementById('game-root'), mode = root?.dataset?.hudMode;
  const ids = mode ? TOUCH_IDS : IDS;
  const spatial = root?.classList.contains('world-3d');
  for (const id of spatial ? ids.concat('manual-combo', 'desk-effects', 'ability-buttons', 'desktop-combat', 'desk-bar') : ids) {
    const e = document.getElementById(id);
    if (!e || e.classList.contains('hidden') || e.classList.contains('idle') ||
        e.classList.contains('he-tucked') || (id === 'minimap-dock' && e.parentElement?.classList.contains('he-tucked'))) continue;
    const r = id === 'sidepanel' ? sheetBounds(e) : e.getBoundingClientRect();
    if (r.width && r.height) out[id] = r;
  }
  // The ability fan's buttons sit outside their parent, over the canvas.
  // On short phones keep the notice lane clear of the actual thumb targets.
  // The full landscape HUD can show the same buttons without a compact mode.
  if (mode === 'combat' || (mode === 'explore' && root.classList.contains('moves-open')) ||
      (document.body?.classList.contains('boss-on') && (mode || laneMode() === 'flat'))) {
    let i = 0;
    for (const button of document.querySelectorAll('#ability-buttons .ability-btn')) {
      const r = button.getBoundingClientRect();
      if (r.width && r.height) out[`ability-${i++}`] = r;
    }
  }
  // Pause the queue while the chapter title and subtitles own the screen.
  if (root?.classList.contains('story-on') || document.querySelector('#modal-overlay:not(.hidden)')) out.modal = true;
  return out;
}

/** Keep the usual anchor when it fits. If a live HUD panel grows into it,
 *  look for a clear band below or beside it before showing the notice. */
export function fitLane(boxes, vw, vh, preferred, height) {
  if (boxes.modal) return null;
  const gap = 6, minWidth = Math.min(164, vw - gap * 2);
  const blockers = Object.values(boxes).filter(r => r.right > 0 && r.left < vw && r.bottom > 0 && r.top < vh);
  const top = Math.max(gap, preferred.top);
  const right = preferred.left + preferred.width;
  if (top + height + gap <= vh && preferred.left >= gap && right <= vw - gap && preferred.width >= minWidth
    && !blockers.some(r => r.top - gap < top + height && r.bottom + gap > top && r.left - gap < right && r.right + gap > preferred.left)) {
    return { ...preferred, top };
  }
  const candidates = [top, ...blockers.map(r => Math.ceil(r.bottom + gap)).filter(y => y > top)].sort((a, b) => a - b);
  for (const y of candidates) {
    if (y + height + gap > vh) continue;
    const row = blockers.filter(r => r.top - gap < y + height && r.bottom + gap > y).sort((a, b) => a.left - b.left);
    let start = gap, best = null, cost = Infinity;
    for (const r of [...row, { left: vw, right: vw }]) {
      const end = Math.floor(r.left - gap), available = end - start;
      if (available >= minWidth) {
        const width = Math.min(Math.max(minWidth, preferred.width), available);
        const left = Math.max(start, Math.min(end - width, preferred.left));
        const offset = Math.abs(left - preferred.left) + Math.max(0, preferred.width - width);
        if (offset < cost) { cost = offset; best = { top: y, left, width }; }
      }
      start = Math.max(start, Math.ceil(r.right + gap));
    }
    if (best) return best;
  }
  return null;
}

/** Where the lane goes: { top, left, width } in px. Pure, for the tests.
 *  `b` maps element ids to their boxes ({ left, top, right, bottom, width, height }). */
export function placeLane(b, vw, mode, scale = 1, spatial = false) {
  const map = b['minimap-panel'], dock = b['minimap-dock'];
  const mm = map && dock ? {
    left: Math.min(map.left, dock.left),
    right: Math.max(map.right, dock.right),
    bottom: Math.max(map.bottom, dock.bottom),
  } : map || dock;
  const bag = b.sidepanel?.width < 100 ? b.sidepanel : null;
  const rightStrip = [bag, b.quickbar, b['combat-resources'], b.adrenaline, b['xp-hud'], b['region-label']];
  const below = (top, left, width) => {
    // The boss bar and the Endless Gate panel can share the column (and on a
    // phone your life bar tops it): go under them.
    for (const id of ['hp-bar', 'boss-bar', 'wave-hud', 'quest-tracker']) {
      const r = b[id];
      if (r && r.left < left + width && r.right > left && r.top < top + 40) top = Math.max(top, r.bottom + 6);
    }
    return top;
  };
  let top, left, width;
  if (mode === 'phone') {
    // Top-left, under the objectives (and the boss bar / gate panel above them),
    // as wide as the gap left of the minimap.
    left = b['quest-tracker']?.left ?? b['boss-bar']?.left ?? 6;
    width = (mm ? mm.left - 6 : vw - 6) - left;
    top = below(6, left, width);
    const clearRight = () => {
      for (const r of rightStrip) {
        if (r && r.left > vw * 0.44 && r.bottom > top && r.top < top + 145) {
          width = Math.min(width, r.left - 6 - left);
        }
      }
    };
    clearRight();
    if (width < 200) {
      // Borrow the space under a wider map footer while keeping the launcher
      // and quick items available. On the narrowest phones the lane can use
      // the original column when all the available space is to its left.
      const column = { left, top, width };
      left = 6; width = vw - 12;
      top = Math.max(top, mm ? mm.bottom + 6 : 0);
      clearRight();
      if (column.width >= width) ({ left, top, width } = column);
    }
  } else if (mode === 'flat' && b.sidepanel?.width >= 100) {
    // An open landscape sheet uses the right half. Read the notices in the
    // remaining play area, under the status bars, without cutting off their actions.
    left = b['quest-tracker']?.left ?? b['hp-bar']?.left ?? 6;
    const edge = b.sidepanel.left - 8;
    const thumb = Math.max(b.joystick?.right ?? 0, b['ability-bar']?.right ?? 0);
    if (thumb && edge - thumb >= 172) left = Math.max(left, thumb + 8);
    width = Math.min(290, edge - left);
    top = below(6, left, width);
  } else if (mode === 'flat') {
    // A phone on its side: right of the strip (objectives, boss bar, gate
    // panel), left of the Bag launcher and the minimap.
    let lo = 6, hi = vw - 6;
    top = Infinity;
    for (const id of ['quest-tracker', 'boss-bar', 'wave-hud']) {
      const r = b[id];
      if (r && r.left < vw / 2) { lo = Math.max(lo, r.right + 8); top = Math.min(top, r.top); }
    }
    if (mm && mm.left > vw / 2) hi = Math.min(hi, mm.left - 8);
    if (top === Infinity) top = 6;
    left = lo;
    width = Math.min(340, hi - lo);
    for (const r of rightStrip) {
      if (!r || r.right <= lo || r.left >= hi || r.bottom <= top || r.top >= top + 110) continue;
      if (r.left - 8 - lo >= 220) width = Math.min(width, r.left - 8 - lo);
      else top = Math.max(top, r.bottom + 6);
    }
    width = Math.max(120, width);
  } else if (spatial && vw >= 1024) {
    // Leave the space between the target and the player's feet free.
    const tracker = b['quest-tracker'];
    left = Math.max(10, Math.min(tracker?.left ?? 12, vw * .08));
    width = Math.min(360 * scale, vw * .32);
    top = below(Math.max(52, (tracker?.bottom ?? 42) + 10), left, width);
  } else {
    // Desktop and tablets: centred under the region name (`scale`: the large
    // screen HUD factor, so the lane fits its zoomed cards).
    width = Math.min(360 * scale, vw - 20);
    left = (vw - width) / 2;
    const rl = b['region-label'];
    // Keep the notice's entrance and exit motion clear of both caption lines.
    top = below(rl ? rl.bottom + 10 : 44, left, width);
    // A side panel made wider or taller (panelsize.js) can reach in under the
    // lane's right end: the lane stops short of it (a few cards run ~250px down).
    const panel = b.sidepanel;
    if (panel && panel.width >= 100 && panel.left < left + width + 8 && panel.top < top + 260) {
      width = Math.max(200, Math.min(width, panel.left - 8 - left));
    }
  }
  return { top: Math.round(top), left: Math.round(left), width: Math.round(width) };
}
