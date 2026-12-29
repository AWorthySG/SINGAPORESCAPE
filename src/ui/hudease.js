// Small, pure helpers that make the HUD easier to read and use: the Interact
// button's short caption, the foldable Objectives tracker, the phone sheet's
// half / full snap, and the quick-use slot's button. ui.js calls in here.
import { onRedraw } from './uifx.js';
import { hpBand } from '../render/playerhp.js';
import { quickUseChoice, quickUse } from '../game/quickuse.js';
import { itemIconSVG, glyphArtHTML } from '../render/icons.js';
import { shortNumber } from '../core/utils.js';
import { getItem } from '../data/items.js';
import { questObjectiveAmount } from './questjournal.js';
import { districtArtwork } from '../data/districtVisuals.js';

const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// ---------------- Interact caption ----------------
// "Chop down Oak tree" is too long for a thumb-sized button: verbs lose their
// trailing words and names their titles, so it reads "Chop Oak", "Talk to Aziz".
const SHORT_VERBS = {
  'Chop down': 'Chop', 'Trade with': 'Trade', 'Steal-from': 'Steal', 'Cook on': 'Cook', 'Brew at': 'Brew',
  'Craft at': 'Craft', 'Fletch at': 'Fletch', 'Smelt at': 'Smelt', 'Smith at': 'Smith', 'Offer at': 'Offer',
  'Pray at': 'Pray', 'Rest at': 'Rest', 'Train at': 'Train', 'Balance on': 'Balance', 'Edge across': 'Edge',
  'Hop across': 'Hop', 'Swing on': 'Swing', 'Slide down': 'Slide', 'Dive into': 'Dive', 'Leave by': 'Leave',
};
const NAME_MAX = 11;

/** A short name: an object's own short label, else the name; a long
 *  townsperson's name drops its title ("Pest Control Officer Aziz" -> "Aziz"). */
export function shortName(name, target) {
  const label = target?.kind === 'obj' && target.ref?.def?.label;
  if (label) return label;
  const s = String(name || '');
  if (s.length <= NAME_MAX || target?.kind !== 'npc') return s;
  return s.split(/\s+/).pop();
}

/** [verb, noun] for the Interact button from the game's label
 *  ([verb, name, skill, tooLow]) and what it points at. */
export function interactCaption(label, target) {
  if (!label) return ['Interact', ''];
  const verb = SHORT_VERBS[label[0]] || label[0];
  // A too-low gathering spot: the name gives way to what you need.
  const need = label[3] ? String(label[1]).match(/needs (.+)\)$/) : null;
  if (need) return ['Needs', need[1]];
  return [verb, shortName(String(label[1]).replace(/ \(.*\)$/, ''), target)];
}

// ---------------- Objectives tracker fold ----------------
export const TRACKER_KEY = 'ss_ui_tracker';
export const TRACKER_SELECTION_KEY = 'ss_ui_tracker_selected';

export function loadTrackerFolded() {
  try { return localStorage.getItem(TRACKER_KEY) === '1'; } catch { return false; }
}
export function saveTrackerFolded(folded) {
  try { localStorage.setItem(TRACKER_KEY, folded ? '1' : '0'); } catch { /* private window: just this visit */ }
}

export function loadTrackerSelection() {
  try {
    const stored = JSON.parse(localStorage.getItem(TRACKER_SELECTION_KEY));
    return new Set(Array.isArray(stored) ? stored.filter((id) => typeof id === 'string' && id) : []);
  } catch { return new Set(); }
}

export function saveTrackerSelection(selection) {
  try { localStorage.setItem(TRACKER_SELECTION_KEY, JSON.stringify([...selection])); } catch { /* private window: just this visit */ }
}

/** Show the tracked objectives in selection order. Other objectives are available in the picker. */
export function trackerHTML(rows, folded, { selected = 0, starter = false, visible } = {}) {
  if (!rows.length) return '';
  if (starter && !folded) return `<div class="trk-rows">${visible?.[0] || rows[0]}</div>`;
  const managed = Array.isArray(visible);
  const shown = managed ? visible : [rows[selected] || rows[0]];
  const count = managed ? shown.length : rows.length;
  const head = `<button type="button" class="trk-title trk-fold" aria-expanded="${folded ? 'false' : 'true'}" title="${folded ? 'Show' : 'Hide'} objectives">`
    // A painted map and pin heads the card (the star glyph shows if it can't load).
    + `<span class="trk-head">${glyphArtHTML('ui-objective', '&#9733;', 20, 'trk-head-ic')}`
    + (folded ? `${count} objective${count === 1 ? '' : 's'}` : managed ? 'Objectives' : 'Objective') + '</span>'
    + `<span class="trk-chev" aria-hidden="true">${glyphArtHTML('ui-collapse', folded ? '&#9656;' : '&#9662;', 14)}</span></button>`;
  if (folded) return head;
  // data-more is the number of available objectives that aren't in the stack.
  const untracked = rows.length - shown.length;
  const more = rows.length > 1 ? `<button type="button" class="trk-more${managed ? ' trk-manage' : ''}"${untracked > 0 ? ` data-more="${untracked}"` : ''}`
    + ` aria-haspopup="dialog" aria-label="${managed ? 'Choose tracked objectives' : 'Switch tracked objective'}">${managed ? 'Track' : 'Switch'}</button>` : '';
  const stack = shown.length > 1 ? ' class="trk-rows trk-multiple" role="region" aria-label="Tracked objectives" tabindex="0"' : ' class="trk-rows"';
  return `<div class="trk-header">${head}${more}</div><div id="tracked-objectives"${stack}>${shown.join('')}</div>`;
}

/** A progress line split for the objective card: the step it is on, and the
 *  count that fills its meter. "Lesson 4/6: Smithing — 0/3" gives the step
 *  "Lesson 4/6: Smithing" and the count "0/3"; "5/8 rats" is all count; a line
 *  with nothing to count ("Talk to Aziz") is all step. */
export function objectiveProgress(text) {
  const s = String(text ?? '').trim();
  const amount = questObjectiveAmount(s);
  if (!amount) return { step: s, count: '', amount: null };
  // The count starts at the first fraction after any step number (as the journal reads it).
  const lead = /^(?:Step|Lesson)\s+\d+\/\d+\b/i.exec(s)?.[0].length || 0;
  const at = lead + s.slice(lead).search(/-?\d[\d,]*\s*\/\s*\d/);
  return { step: s.slice(0, at).replace(/[\s:·—–-]+$/, ''), count: s.slice(at), amount };
}

/** The mint meter under an objective: how much of `need` is done. */
export function objectiveMeterHTML(have, need) {
  if (!(need > 0)) return '';
  const pct = Math.round(Math.min(Math.max(have / need, 0), 1) * 100);
  return `<span class="trk-meter" aria-hidden="true"><i style="width:${pct}%"></i></span>`;
}

/** One objective on the card (styles/objectivecard.css): a painted tile, the
 *  name in bold and, under it, the step in muted type and a mint meter with
 *  its count in a pill. `ic` names the tile's kind (trk-quest, trk-bounty),
 *  `art` is its picture and `after` sits at the end of the name's line (the
 *  pointer to a target: the meter's line has no room for it on a phone). */
export function objectiveRowHTML({ ic = '', art = '', tile = '', name, progress = '', after = '', ready = false }) {
  const { step, count, amount } = objectiveProgress(progress);
  const done = amount && amount.have >= amount.need;
  const sub = (step ? `<span class="trk-step">${esc(step)}</span>` : '')
    + (amount ? objectiveMeterHTML(amount.have, amount.need) : '')
    + (count ? `<span class="trk-prog${done ? ' done' : ''}">${esc(count)}</span>` : '');
  const top = `<span class="trk-top"><b class="trk-name">${esc(name)}</b>${after ? `<span class="trk-where">${after}</span>` : ''}</span>`;
  return `<div class="trk-row trk-card${ready ? ' trk-ready' : ''}"><span class="trk-ic ${ic}" aria-hidden="true"${tile}>${art}</span>`
    + `<span class="trk-main">${top}${sub ? `<span class="trk-sub">${sub}</span>` : ''}</span></div>`;
}

/** A quest's row: its district's painting once you have been there (the
 *  journal's rule), else the quest scroll; "ready" when only a hand-in is left. */
export function questTrackerRow(game, quest, progress, guide) {
  const d = game.zonesVisited?.has?.(quest.region) ? districtArtwork(quest.region) : null;
  const art = d ? `<img src="${esc(d.src)}" alt="" width="24" height="24" decoding="async">` : glyphArtHTML('ui-quest-unknown', '!', 24);
  const ready = guide?.kind === 'npc' && /^(Hand in|Report (back )?to)\b/i.test(guide.text || '');
  return objectiveRowHTML({ ic: 'trk-quest', art, tile: d ? ` style="--district-paper:${esc(d.paper)}"` : '', name: quest.name, progress, ready });
}

/** True when the shop's sell side (your pack) is small beside its stock, so
 *  the stock can take the wider column. */
export function sellSideSmall(sellCount, stockCount) {
  return sellCount * 2 <= stockCount;
}

// ---------------- Phone sheet snap ----------------
/** Where a dragged phone sheet settles. `full`: it was at full height; `dy`:
 *  how far the finger moved (down is positive); `h`: the sheet's height.
 *  Returns 'full', 'half', 'close' or null (stay as it was). */
export function sheetSnap({ full, dy, h }) {
  if (dy <= -40) return 'full';
  if (full) {
    if (dy > Math.max(160, h * 0.55)) return 'close';
    return dy >= 40 ? 'half' : null;
  }
  return dy > 70 ? 'close' : null;
}

// ---------------- Quick-use slot ----------------
/** The quick-use button beside the Attack button (touch screens; F on a
 *  keyboard): the food or potion a tap uses, with how many you carry. */
export class QuickSlot {
  constructor(ui) {
    this.ui = ui;
    this.game = ui.game;
    this.el = null;
    this._sig = null;
    // A burst of bag or life changes redraws it once a frame (ui._soon), not once each.
    const draw = () => this.render();
    onRedraw(ui, 'tick', draw);
    for (const ev of ['hp', 'inventory']) this.game.bus.on(ev, () => (ui._soon ? ui._soon('quickslot', () => this.render()) : this.render()));
  }

  _button() {
    if (this.el || typeof document === 'undefined') return this.el;
    const dock = document.getElementById('quickbar') || document.getElementById('ability-bar');
    if (!dock) return null;
    const b = document.createElement('button');
    b.id = 'quick-slot';
    b.type = 'button';
    b.className = 'hidden';
    b.setAttribute('aria-keyshortcuts', 'F');
    b.addEventListener('click', () => { quickUse(this.game); this.render(); });
    dock.before(b);
    this.game.ui?.positionTouchPad?.();
    this.el = b;
    return b;
  }

  render() {
    const b = this._button();
    if (!b) return;
    const max = this.game.maxHp();
    const c = quickUseChoice(this.game, max);
    const low = !!c && this.game.player.alive && hpBand(this.game.player.hp / max) === 2;
    const sig = c ? `${c.id}|${c.count}|${low}` : '';
    if (sig === this._sig) return;
    this._sig = sig;
    b.classList.toggle('hidden', !c);
    b.classList.toggle('heal-now', !!low);
    if (!c) return;
    b.innerHTML = `${itemIconSVG(c.id, 30)}<span class="qs-n">${shortNumber(c.count)}</span>`;
    const what = `${c.drink ? 'Drink' : 'Eat'} ${getItem(c.id).name.toLowerCase()}`;
    b.title = `${what} (F)`;
    b.setAttribute('aria-label', what);
  }
}
