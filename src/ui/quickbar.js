// The quick bar on screen: a magnifier (command search), the player's
// favourite actions (one tap each; Shift+1 to Shift+6 on a keyboard, since 1-5
// already pick the panel tabs) and a small pencil that opens the edit window.
// On a wide desktop dock they sit on the dock itself (the owner's ask: no
// folded menu): the slots as square buttons beside the activity card, the
// search, Life skills, shortcuts and pencil as round buttons by the food slot
// (styles/dock.css). Elsewhere (touch, narrow windows) the "⋯" button opens
// them as Quick actions, beside the minimap on touch. The Auto modes' slots
// (battle, gather, quest) aren't drawn here: their switches live on the
// activity card (compacthud.js), so a second Auto battle button would only be
// a duplicate; their Shift+number still works. Nor are Eat, Teleport home and
// Next quest step (QB_ON_SCREEN), for the same reason. The actions live in
// game/quickbar.js. The Life skills button opens a grid of every life skill:
// one tap goes and starts it (game/quickbar.js startLifeSkill). While the
// gathering card shows, its own "Life skills ›" opens that grid, so the small
// button stands down (styles/dock.css).
import { QB_ACTIONS, QB_SLOTS, QB_DEFAULT, quickbarOf, setQuickSlot, runQuickAction, LIFE_SHORTCUTS, lifeShortcutHint, startLifeSkill } from '../game/quickbar.js';
import { SKILL_BY_ID } from '../data/skills.js';
import { levelProgress, maxLevelFor } from '../data/xp.js';
import { QUICK_SLOT_KEYS, shortcutChord, shortcutLabel } from '../data/keyboard.js';
import { openCompendium } from './codexui.js';
import { itemIconSVG, skillIconSVG, tabIconSVG, uiIconHTML, playIconHTML, glyphArtHTML } from '../render/icons.js';

const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/** An action's icon ({ tab | play | ui | skill | item: id }), from the existing art. */
export function qbIconHTML(icon, size = 26) {
  if (!icon) return '';
  if (icon.item) return itemIconSVG(icon.item, size);
  if (icon.skill) return skillIconSVG(icon.skill, size);
  if (icon.tab) return tabIconSVG(icon.tab, size);
  if (icon.ui) return uiIconHTML(icon.ui, size);
  if (icon.play) return playIconHTML(icon.play, size);
  return '';
}

/** A button's name under its icon in the quick actions grid. */
export const qbLabel = (label) => `<span class="qb-lbl" aria-hidden="true">${esc(label)}</span>`;

/** The slot keys: Shift and the digit (the plain digits pick the panel tabs). */
export const slotOfKey = (e, key = shortcutChord(e)) => e.ctrlKey || e.metaKey || e.altKey ? -1 : QUICK_SLOT_KEYS.indexOf(key);

/** A slot's key badge: "⇧1" (a bare "1" read as the digit, which picks a
 *  panel tab instead). */
export const slotKeyLabel = (i, bindings) => shortcutLabel(bindings, QUICK_SLOT_KEYS[i]).replace('Shift+', '⇧');

/** The slots the bar leaves off: the Auto switches, which the activity card's
 *  Battle / Gather / Quest pills already show (and toggle). */
export const QB_ON_CARD = new Set(['battle', 'gather', 'autoquest']);

/** The slots the bar leaves off because a button that is always on screen does
 *  the same thing (the owner's ask: no repeats), with that button's name. A
 *  saved bar keeps them, and their Shift+digit still runs them. */
export const QB_ON_SCREEN = {
  eat: 'the food button',   // quickUse, as F (hudease.js)
  home: 'the Town button under the map',   // the town teleport, as K (lifeskillui.js)
  quest: "the objective card's Go",   // questTravel on the tracked quest
};

/** True when a key press belongs to a text box, not the game. */
export const typing = (t) => !!t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable);

export class QuickBar {
  constructor(ui) {
    this.ui = ui;
    this.game = ui.game;
    this.el = null;
    this._sig = '';
    // The Compendium opener the bar's action calls (ui.js has none of its own).
    ui.openCompendium ??= (article = null) => openCompendium(ui, article);
    ui.openLifeSkills ??= () => this.openLife();
    quickbarOf(this.game);
    for (const ev of ['quickbar', 'autobattle', 'autogather', 'autoquest', 'shortcuts']) this.game.bus.on(ev, () => this.render());
    if (typeof document === 'undefined') return;
    this.render();
  }

  tap(i) {
    const key = quickbarOf(this.game)[i];
    if (key) runQuickAction(this.game, key, this.ui);
  }

  _mount() {
    if (this.el || typeof document === 'undefined') return this.el;
    const root = document.getElementById('centre-hud');
    if (!root) return null;
    const el = document.createElement('div');
    el.id = 'quickbar';
    el.setAttribute('role', 'toolbar');
    el.setAttribute('aria-label', 'Quick bar');
    this._setOpen = (open, restoreFocus = false) => {
      el.classList.toggle('open', open);
      const more = el.querySelector('.qb-more');
      more?.setAttribute('aria-expanded', String(open));
      if (restoreFocus) more?.focus({ preventScroll: true });
    };
    el.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      if (b.classList.contains('qb-more')) { this._setOpen(!el.classList.contains('open')); return; }
      this._setOpen(false, true);
      if (b.id === 'qb-search') this.ui.cmdSearch?.open();
      else if (b.id === 'qb-life') this.openLife();
      else if (b.id === 'qb-shortcuts') this.ui.openKeyboardGuide?.();
      else if (b.classList.contains('qb-edit')) this.openEdit();
      else if (b.dataset.slot) this.tap(Number(b.dataset.slot));
    });
    el.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape' || !el.classList.contains('open')) return;
      e.preventDefault();
      this._setOpen(false, true);
    });
    document.addEventListener('pointerdown', (e) => {
      if (el.classList.contains('open') && !el.contains(e.target)) this._setOpen(false);
    }, true);
    root.querySelector('#ability-bar').before(el);
    this.el = el;
    return el;
  }

  render() {
    const el = this._mount();
    if (!el) return;
    const g = this.game, bar = quickbarOf(g);
    const bindings = g.shortcutBindings;
    const sig = bar.join(',') + '|' + bar.map((k) => (QB_ACTIONS[k]?.on?.(g) ? 1 : 0)).join('')
      + '|' + [...QUICK_SLOT_KEYS, 'Shift+G'].map((key) => shortcutLabel(bindings, key)).join(',');
    if (sig === this._sig) return;
    this._sig = sig;
    // The "⋯" button folds everything into Quick actions on touch and in
    // narrow windows; a wide desktop dock hides it and shows the two groups
    // inside on the dock itself: the tools (search, life skills, shortcuts,
    // the pencil) and the slots (styles/dock.css places each).
    let html = `<button type="button" class="qb-btn qb-more" title="Your quick actions" aria-label="Quick actions" aria-expanded="${el.classList.contains('open')}" aria-controls="quick-actions">${glyphArtHTML('ui-more', '&#8943;', 24)}</button>`;
    html += '<div class="qb-pop" id="quick-actions">';
    html += '<div class="qb-tools" role="group" aria-label="Search and tools">';
    html += `<button type="button" id="qb-search" class="qb-btn" title="Search windows, skills, places, quests, monsters and items (/ or Ctrl+K)" aria-label="Search">${playIconHTML('ui-search', 24)}${qbLabel('Search')}</button>`;
    const lifeKey = shortcutLabel(bindings, 'Shift+G');
    html += `<button type="button" id="qb-life" class="qb-btn" title="Life skills (${lifeKey})" aria-label="Life skills" aria-keyshortcuts="${lifeKey}">${playIconHTML('ui-life-skills', 24)}${qbLabel('Life skills')}</button>`;
    html += `<button type="button" id="qb-shortcuts" class="qb-btn" title="Keyboard shortcuts (?)" aria-label="Keyboard shortcuts" aria-keyshortcuts="?"><span class="qb-shortcut-mark" aria-hidden="true">?</span>${qbLabel('Shortcuts')}</button>`;
    html += `<button type="button" class="qb-btn qb-edit" title="Choose the quick bar's actions" aria-label="Edit quick bar">${glyphArtHTML('ui-edit', '&#9998;', 24)}${qbLabel('Edit')}</button>`;
    html += '</div>';
    let slots = '', shown = 0;
    bar.forEach((key, i) => {
      const a = QB_ACTIONS[key];
      if (!a || QB_ON_CARD.has(key) || QB_ON_SCREEN[key]) return;   // (its switch is on the activity card; its button is on screen)
      const on = a.on ? a.on(g) : null;
      const keyLabel = shortcutLabel(bindings, QUICK_SLOT_KEYS[i]);
      shown++;
      slots += `<button type="button" class="qb-btn qb-slot${on ? ' on' : ''}" data-slot="${i}" data-action="${esc(key)}"`
        + `${on !== null ? ` aria-pressed="${on}"` : ''} title="${esc(a.label)}${on !== null ? (on ? ' (on)' : ' (off)') : ''} (${keyLabel})" aria-label="${esc(a.label)}" aria-keyshortcuts="${keyLabel}">`
        + `${qbIconHTML(a.icon)}${qbLabel(a.label)}<kbd class="qb-key" aria-hidden="true">${slotKeyLabel(i, bindings)}</kbd></button>`;
    });
    // On the dock the slots stand in two rows, as many columns as that takes.
    html += `<div class="qb-slots" role="group" aria-label="Quick slots" style="--qb-cols: ${Math.max(1, Math.ceil(shown / 2))}">${slots}</div>`;
    html += '</div>';
    const focused = el.contains(document.activeElement) ? [...el.querySelectorAll('button')].indexOf(document.activeElement) : -1;
    el.innerHTML = html;
    if (focused >= 0) (el.querySelectorAll('button')[focused] || el.querySelector('.qb-more'))?.focus({ preventScroll: true });
  }

  /** The Life skills grid: every life skill, with what a tap would do now. A
   *  card each (styles/mapguides.css): the skill's painting, its level in a
   *  pill, the name in full, what a tap does, how far into the level it is
   *  (the Skills tab's bar) and a Go pill. The whole card is the button. */
  openLife() {
    const g = this.game;
    const draw = (body) => {
      body.innerHTML = '<div class="modal-hint">One tap walks you to the best spot for your level and starts: gathering carries on by itself (auto gather), and a station makes everything you can.</div>'
        + '<div class="life-grid">' + LIFE_SHORTCUTS.map((s) => {
          const level = g.skills.level(s), hint = lifeShortcutHint(g, s), top = level >= maxLevelFor(s);
          const pct = Math.round(levelProgress(g.skills.xp?.[s] ?? 0, maxLevelFor(s)) * 100);
          return `<button type="button" class="life-btn" data-life="${esc(s)}"${hint ? ` title="${esc(hint)}"` : ''}>`
            + `<span class="life-ic">${skillIconSVG(s, 64)}</span><span class="life-lv">Lv ${level}</span>`
            + `<span class="life-txt"><b>${esc(SKILL_BY_ID[s]?.name || s)}</b><small>${esc(hint)}</small></span>`
            + `<span class="life-xp" title="${top ? 'Top level' : `${pct}% of the way to level ${level + 1}`}"><i style="width: ${pct}%"></i></span>`
            + '<span class="life-go" aria-hidden="true">Go</span></button>';
        }).join('') + '</div>';
      body.querySelectorAll('.life-btn').forEach((b) => b.addEventListener('click', () => {
        this.ui.closeModal?.();   // first: lighting a fire asks how many logs in a window of its own
        startLifeSkill(g, b.dataset.life, this.ui);
      }));
    };
    this.ui.openModal('Life skills', draw);
  }

  /** The edit window: a picker per slot, grouped like the actions. */
  openEdit() {
    const g = this.game;
    const groups = {};
    for (const [key, a] of Object.entries(QB_ACTIONS)) (groups[a.group] ||= []).push([key, a.label]);
    const options = (cur) => '<option value="">(empty)</option>' + Object.entries(groups).map(([name, list]) => `<optgroup label="${esc(name)}">`
      + list.map(([k, label]) => `<option value="${esc(k)}"${k === cur ? ' selected' : ''}>${esc(label)}</option>`).join('') + '</optgroup>').join('');
    const draw = (body) => {
      const bar = quickbarOf(g);
      body.innerHTML = '<div class="modal-hint">Pick what each slot does. One tap runs it; on a keyboard, Shift and the slot\'s number. Empty slots are hidden, and so are Auto battle, gather and quest: their switches are the pills on the Auto card. Eat best food, Teleport home and Next quest step are hidden too: they are already on screen as the food button, the Town button and the objective\'s Go. A hidden slot\'s Shift key still works.</div>'
        + '<div class="qb-edit-list">' + bar.map((key, i) => `<label class="qb-edit-row"><span class="qb-edit-ic">${qbIconHTML(QB_ACTIONS[key]?.icon, 28)}</span>`
          + `<b>${i + 1}</b><select class="bank-search" data-slot="${i}" aria-label="Slot ${i + 1}">${options(key)}</select>`
          + (QB_ON_SCREEN[key] ? `<small class="qb-edit-note">Already on screen as ${esc(QB_ON_SCREEN[key])}, so not drawn on the bar. ${slotKeyLabel(i, g.shortcutBindings)} still runs it.</small>` : '')
          + '</label>').join('') + '</div>'
        + '<div class="dialogue-options"><button type="button" class="dialogue-option qb-reset">Back to the defaults</button></div>';
      body.querySelectorAll('select').forEach((s) => s.addEventListener('change', () => { setQuickSlot(g, Number(s.dataset.slot), s.value || null); draw(body); }));
      body.querySelector('.qb-reset').addEventListener('click', () => { QB_DEFAULT.forEach((k, i) => setQuickSlot(g, i, k)); draw(body); });
    };
    this.ui.openModal('Quick bar', draw);
  }
}
