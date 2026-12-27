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
import { QB_ACTIONS, QB_DEFAULT, quickbarOf, setQuickSlot, runQuickAction, LIFE_SHORTCUTS, lifeShortcutPlan, startLifeSkill, lifeAutoPlan, activeLifeAuto, tackleLabel } from '../game/quickbar.js';
import { autoIntent, autoPreviewHTML, lifeDetail, runAutoControl } from './lifeautoui.js';
import { currentTackleLabel } from './fishingui.js';
import { hudFlag } from './hudflags.js';
import { QUESTS } from '../data/quests.js';
import { SKILL_BY_ID } from '../data/skills.js';
import { skillProgress, maxLevelFor } from '../data/xp.js';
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

// A slot appears in the editor preview exactly where the dock puts it.
const shownOnBar = (key) => !!QB_ACTIONS[key] && !QB_ON_CARD.has(key) && !QB_ON_SCREEN[key];

function questActionLabel(game) {
  const id = game.primaryQuestId;
  const name = id && game.quests?.[id]?.state === 'active' && QUESTS.find((q) => q.id === id)?.name;
  return name ? `${QB_ACTIONS.quest.label} · ${name}` : QB_ACTIONS.quest.label;
}

function barPreview(bar, labels, bindings) {
  const visible = [], hidden = [];
  bar.forEach((key, i) => {
    const action = QB_ACTIONS[key];
    if (!action) return;
    const list = shownOnBar(key) ? visible : hidden;
    list.push(`<li>${qbIconHTML(action.icon, 24)}<span data-preview="${esc(key)}">${esc(labels[key])}</span><kbd>${esc(slotKeyLabel(i, bindings))}</kbd></li>`);
  });
  const group = (title, list) => `<section><h3>${title} · ${list.length}</h3>`
    + (list.length ? `<ul>${list.join('')}</ul>` : '<small>None</small>') + '</section>';
  return '<div class="qb-preview" role="group" aria-label="Quick bar preview">'
    + group('Visible on bar', visible) + group('Shortcut only', hidden) + '</div>';
}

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
    this.game.bus.on('tick', () => ui.modal?.syncLifeAuto?.());
    for (const ev of ['quickbar', 'autobattle', 'autogather', 'autoquest', 'shortcuts']) this.game.bus.on(ev, () => this.render());
    // Auto quest can finish the chosen quest while a slot picker is open.
    for (const ev of ['primaryquest', 'quest']) this.game.bus.on(ev, () => {
      if (ui.modal?.title !== 'Quick bar') return;
      const label = questActionLabel(this.game);
      ui.el.modalBody.querySelectorAll('.qb-preview [data-preview="quest"], .qb-edit-row option[value="quest"]')
        .forEach((el) => { el.textContent = label; });
    });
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
      if (open) this.ui.phoneField?.close();
      el.classList.toggle('open', open);
      hudFlag('quickbar-open', open);   // its dock rises over the side menu (hud-desktop.css)
      const more = el.querySelector('.qb-more');
      more?.setAttribute('aria-expanded', String(open));
      if (restoreFocus) more?.focus({ preventScroll: true });
    };
    el.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      if (b.classList.contains('qb-more')) { this._setOpen(!el.classList.contains('open')); return; }
      this._setOpen(false, true);
      if (b.dataset.phoneTool) this.ui.phoneField?.show(b.dataset.phoneTool);
      else if (b.id === 'qb-search') this.ui.cmdSearch?.open();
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
    html += `<button type="button" id="qb-shortcuts" class="qb-btn" title="Keyboard shortcuts (?)" aria-label="Keyboard shortcuts" aria-keyshortcuts="?">${playIconHTML('ui-help', 24)}${qbLabel('Shortcuts')}</button>`;
    html += `<button type="button" class="qb-btn qb-edit" title="Choose the quick bar's actions" aria-label="Edit quick bar">${glyphArtHTML('ui-edit', '&#9998;', 24)}${qbLabel('Edit')}</button>`;
    html += '</div>';
    let slots = '', shown = 0;
    bar.forEach((key, i) => {
      const a = QB_ACTIONS[key];
      if (!shownOnBar(key)) return;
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
    this.ui.phoneField?.connectShortcuts();
    if (focused >= 0) (el.querySelectorAll('button')[focused] || el.querySelector('.qb-more'))?.focus({ preventScroll: true });
  }

  /** The Life skills grid: every life skill, with what a tap would do now. A
   *  card each (styles/mapguides.css): the skill's painting, its level in a
   *  pill, the name in full, what a tap does, how far into the level it is
   *  (the Skills tab's bar) and its action. The whole card is the button. */
  openLife() {
    const g = this.game;
    let auto = false, message = '';
    const draw = (body) => {
      const skills = auto ? LIFE_SHORTCUTS.filter((s) => SKILL_BY_ID[s].group !== 'combat') : LIFE_SHORTCUTS;
      const active = activeLifeAuto(g), care = g.parenting?.auto;
      let tackle = currentTackleLabel(g), shortRig = tackleLabel(g);
      const running = [active, care && 'parenting'].filter(Boolean);
      const hint = auto
        ? 'Tap a skill to start. Make all can use several recipes at the same station. Tap a running skill to stop it.'
        : 'Gathering uses your saved picks and range. With no picks, it finds the best safe spot. Make all uses every recipe you can make at that station.';
      body.innerHTML = '<div class="life-modes" role="group" aria-label="Life skill actions">'
        + `<button type="button" data-life-mode="shortcuts" aria-pressed="${!auto}">Shortcuts</button>`
        + `<button type="button" data-life-mode="auto" aria-pressed="${auto}">Auto${running.length ? ' · On' : ''}</button>`
        + '<button type="button" data-open-activities>Activities</button></div>'
        + `<button type="button" class="life-tackle" data-training-plan>${skillIconSVG('smithing', 28)}<b>Training plan</b><span>${g.trainingPlan?.active ? 'Running' : 'Plan activities'} ›</span></button>`
        + `<button type="button" class="life-tackle" data-fishing-tackle>${skillIconSVG('fishing', 28)}<b>Bait &amp; lures</b><span data-tackle-label>${esc(tackle)} ›</span></button>`
        + running.map((skill) => `<div class="life-auto-guide"><div class="life-auto-summary"><b>${esc(SKILL_BY_ID[skill].name)}</b><small>Auto running</small></div>`
          + `<button type="button" class="wm-go" data-life-stop="${esc(skill)}" aria-label="Stop Auto for ${esc(SKILL_BY_ID[skill].name)}">Stop Auto</button></div>`).join('')
        + `<div class="modal-hint">${hint}</div><div class="life-auto-feedback" role="status">${esc(message)}</div>`
        + '<div class="life-grid">' + skills.map((s) => {
          const level = g.skills.level(s), plan = auto ? lifeAutoPlan(g, s) : lifeShortcutPlan(g, s), top = level >= maxLevelFor(s);
          const pct = Math.round(skillProgress(g.skills, s) * 100);
          const action = auto && plan.active ? 'Stop Auto' : auto && plan.blocked ? 'See requirements' : plan.action;
          const intent = auto ? ` data-life-auto="${autoIntent(plan)}"` : '';
          const detail = auto ? autoPreviewHTML(g, s, plan) : lifeDetail(g, s, plan);
          const preview = s === 'fishing' ? detail.replace(esc(shortRig), `<span data-life-rig>${esc(shortRig)}</span>`) : detail;
          return `<button type="button" class="life-btn" data-life="${esc(s)}"${intent} title="${esc(plan.hint)}">`
            + `<span class="life-ic">${skillIconSVG(s, 64)}</span><span class="life-lv">Lv ${level}</span>`
            + `<span class="life-txt"><b>${esc(SKILL_BY_ID[s]?.name || s)}</b><small>${preview}</small></span>`
            + `<span class="life-xp" title="${top ? 'Top level' : `${pct}% of the way to level ${level + 1}`}"><i style="width: ${pct}%"></i></span>`
            + `<span class="life-go${plan.blocked ? ' life-check' : ''}">${esc(action)}</span></button>`;
        }).join('') + '</div>';
      const redraw = (selector) => {
        const scroll = body.scrollTop;
        draw(body);
        body.scrollTop = scroll;
        if (selector) body.querySelector?.(selector)?.focus({ preventScroll: true });
      };
      // Route planning is relatively expensive. Refresh on a change of job,
      // never on every tick or each item picked up.
      if (this.ui.modal) this.ui.modal.syncLifeAuto = () => {
        const label = currentTackleLabel(g);
        if (tackle !== label) {
          tackle = label;
          body.querySelector('[data-tackle-label]').textContent = label + ' ›';
          const fishing = body.querySelector('[data-life="fishing"]');
          const rig = fishing?.querySelector('[data-life-rig]');
          const nextRig = tackleLabel(g);
          if (rig) rig.textContent = nextRig;
          if (fishing) fishing.title = fishing.title.replace(shortRig, nextRig);
          shortRig = nextRig;
        }
        if (active === activeLifeAuto(g) && care === g.parenting?.auto) return;
        const skill = body.ownerDocument?.activeElement?.dataset?.life;
        message = '';
        redraw(skill && `[data-life="${skill}"]`);
      };
      body.querySelectorAll('[data-life-mode]').forEach((b) => b.addEventListener('click', () => {
        auto = b.dataset.lifeMode === 'auto';
        message = '';
        redraw(`[data-life-mode="${b.dataset.lifeMode}"]`);
      }));
      body.querySelector?.('[data-fishing-tackle]')?.addEventListener('click', () => {
        const scroll = body.scrollTop;
        this.ui.openFishingTackle(null, { back: () => {
          this.ui.openModal('Life skills', draw);
          body.scrollTop = scroll;
          body.querySelector('[data-fishing-tackle]')?.focus({ preventScroll: true });
        } });
      });
      body.querySelector('[data-training-plan]').onclick = () => this.ui.openTrainingPlan();
      body.querySelector('[data-open-activities]')?.addEventListener('click', () =>
        openLifePlay(this.ui, null, () => this.ui.openModal('Life skills', draw)));
      body.querySelectorAll('[data-life-stop]').forEach((b) => b.addEventListener('click', () => {
        message = runAutoControl(this.ui, b.dataset.lifeStop, 'stop');
        redraw('[data-life-mode][aria-pressed=true]');
      }));
      body.querySelectorAll('.life-btn').forEach((b) => b.addEventListener('click', () => {
        if (auto) {
          const { life, lifeAuto } = b.dataset;
          if (lifeAuto === 'check') {
            this.ui.openSkillGuide(life, { back: this.ui.rememberModal?.(b) });
            return;
          }
          const modal = this.ui.modal;
          message = runAutoControl(this.ui, life, lifeAuto);
          if (modal === this.ui.modal) redraw(`[data-life="${life}"]`);
          return;
        }
        this.ui.closeModal?.();   // first: lighting a fire asks how many logs in a window of its own
        startLifeSkill(g, b.dataset.life, this.ui);
      }));
    };
    this.ui.openModal('Life skills', draw);
  }

  /** The edit window: a picker per slot, grouped like the actions. */
  openEdit() {
    if (this.ui.deskBarActive?.()) return this.ui.openDeskBar();
    const g = this.game;
    const groups = {}, labels = {};
    for (const [key, a] of Object.entries(QB_ACTIONS)) {
      labels[key] = a.label;
      (groups[a.group] ||= []).push(key);
    }
    const options = (cur) => '<option value="">(empty)</option>' + Object.entries(groups).map(([name, list]) => `<optgroup label="${esc(name)}">`
      + list.map((k) => `<option value="${esc(k)}"${k === cur ? ' selected' : ''}>${esc(labels[k])}</option>`).join('') + '</optgroup>').join('');
    const draw = (body) => {
      const bar = quickbarOf(g);
      labels.quest = questActionLabel(g);
      body.innerHTML = barPreview(bar, labels, g.shortcutBindings)
        + '<div class="modal-hint">Choose an action for each key. Actions already on screen keep their shortcut. Empty slots stay hidden.</div>'
        + '<div class="qb-edit-list">' + bar.map((key, i) => {
          const badge = esc(slotKeyLabel(i, g.shortcutBindings));
          const where = QB_ON_CARD.has(key) ? 'a switch on the activity card' : QB_ON_SCREEN[key];
          return `<label class="qb-edit-row"><span class="qb-edit-ic">${qbIconHTML(QB_ACTIONS[key]?.icon, 28)}</span>`
            + `<b>${badge}</b><select class="bank-search" data-slot="${i}" aria-label="Slot ${i + 1} (${esc(shortcutLabel(g.shortcutBindings, QUICK_SLOT_KEYS[i]))})">${options(key)}</select>`
            + (where ? `<small class="qb-edit-note">Already on screen as ${esc(where)}. ${badge} still runs it.</small>` : '')
            + '</label>';
        }).join('') + '</div>'
        + '<div class="dialogue-options"><button type="button" class="dialogue-option qb-reset">Back to the defaults</button></div>';
      body.querySelectorAll('select').forEach((s) => s.addEventListener('change', () => {
        setQuickSlot(g, Number(s.dataset.slot), s.value || null);
        draw(body);
        body.querySelector(`select[data-slot="${s.dataset.slot}"]`)?.focus?.({ preventScroll: true });
      }));
      body.querySelector('.qb-reset').addEventListener('click', () => {
        QB_DEFAULT.forEach((k, i) => setQuickSlot(g, i, k));
        draw(body);
        body.querySelector('.qb-reset')?.focus?.({ preventScroll: true });
      });
    };
    this.ui.openModal('Quick bar', draw);
  }
}
import { openLifePlay } from './lifePlay.js';
