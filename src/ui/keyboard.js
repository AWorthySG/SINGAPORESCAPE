// Gameplay shortcuts and the in-game reference share the same bindings.
import { handsOn } from '../game/playbalance.js';
import { vehiclePassive } from '../data/abilities.js';
import { isCombatPotion, quickUse, useAssignedCombatPotion } from '../game/quickuse.js';
import { QB_ACTIONS, quickbarOf, runQuickAction } from '../game/quickbar.js';
import { POTIONS, POTION_IDS } from '../data/trades.js';
import { slotOfKey, typing } from './quickbar.js';
import { closeTopWindow, keepTabInDialog } from './windowease.js';

import {
  ABILITY_KEYS, AWORTHY_RESOLVE_SHORTCUT, BOSS_FINDER_SHORTCUT, CLASS_TECHNIQUE_SHORTCUT, COMBAT_POTION_SHORTCUT, ENCHANT_SHORTCUT, EQUIP_BEST_SHORTCUT, IMPROVE_GEAR_SHORTCUT,
  DEPOSIT_LOOT_SHORTCUT, KEYBOARD_GROUPS, LOCAL_MAP_SHORTCUT, PANEL_SHORTCUTS, QUICK_SLOT_KEYS, REBINDABLE_KEYS, REFINE_SHORTCUT,
  REACTION_SHORTCUT, STEP_SHORTCUT, SACRIFICE_SHORTCUT, keyOwner, resetShortcutBindings, setShortcutBinding, shortcutChord, shortcutLabel,
} from '../data/keyboard.js';

const panelKeys = Object.fromEntries(Object.entries(PANEL_SHORTCUTS).map(([view, key]) => [key, view]));
const bank = (g, ui) => runQuickAction(g, 'bank', ui);
const quest = (g, ui) => runQuickAction(g, 'quest', ui);
const actions = {
  [REACTION_SHORTCUT.toLowerCase()]: (_g, ui) => ui.timedResponse?.(),
  [STEP_SHORTCUT.toLowerCase()]: (g) => g.triggerQuickStep?.(),
  g: (g) => g.attackNearest(),
  tab: (g) => g.nextTarget(),
  f: (g) => quickUse(g),
  [COMBAT_POTION_SHORTCUT.toLowerCase()]: (g) => useAssignedCombatPotion(g),
  [CLASS_TECHNIQUE_SHORTCUT.toLowerCase()]: (g) => g.activateAbilityKey(CLASS_TECHNIQUE_SHORTCUT),
  [AWORTHY_RESOLVE_SHORTCUT.toLowerCase()]: (g) => g.activateAbilityKey(AWORTHY_RESOLVE_SHORTCUT),
  q: (g) => g.toggleSpec(),
  l: (g) => g.prayerBurst(),
  e: (g) => g.interact(),
  p: (g) => g.pickpocketNearest(),
  h: (g) => { if (g.jobClass === 'merchant') g.hireMercenary(); },
  t: (g) => g.toggleAutoBattle(),
  y: (g) => g.toggleAutoGather(),
  u: (g) => g.toggleAutoQuest(),
  'shift+g': (_g, ui) => ui.openLifeSkills(),
  'shift+u': (_g, ui) => ui.openPhone?.(),
  'shift+q': quest, j: quest,
  'shift+e': bank, n: bank,
  [EQUIP_BEST_SHORTCUT.toLowerCase()]: (g) => g.equipBest(),
  [REFINE_SHORTCUT.toLowerCase()]: (_g, ui, e) => ui.openGearShortcut('refine', e.target),
  [ENCHANT_SHORTCUT.toLowerCase()]: (_g, ui, e) => ui.openGearShortcut('enchant', e.target),
  [SACRIFICE_SHORTCUT.toLowerCase()]: (_g, ui, e) => ui.openGearShortcut('sacrifice', e.target),
  [IMPROVE_GEAR_SHORTCUT.toLowerCase()]: (_g, ui) => ui.openImproveGear(),
  [BOSS_FINDER_SHORTCUT.toLowerCase()]: (_g, ui) => ui.openBossFinder?.(),
  k: (g) => g.teleports?.start('town'),
  r: (g) => g.teleports?.start('grave'),
  m: (_g, ui) => ui.openWorldMap(),
  [LOCAL_MAP_SHORTCUT.toLowerCase()]: (_g, ui) => ui.openLocalMap(),
  i: (_g, ui) => ui.toggleMenu(),
  '?': (_g, ui) => openKeyboardControls(ui, { focusSearch: true }),
};
const actionByKey = new Map(Object.entries(actions));
const activePlay = new Set([...ABILITY_KEYS, 'f', 'g', 'q', 'l', 'e', 'p', COMBAT_POTION_SHORTCUT.toLowerCase(),
  CLASS_TECHNIQUE_SHORTCUT.toLowerCase(), AWORTHY_RESOLVE_SHORTCUT.toLowerCase(), REACTION_SHORTCUT.toLowerCase(), STEP_SHORTCUT.toLowerCase()]);

export function showShortcutHint(control, game, key) {
  if (!control?.dataset) return;
  control.dataset.shortcutDefault = key;
  control.dataset.shortcutTitle ??= control.title || '';
  const label = shortcutLabel(game?.shortcutBindings, key);
  if (label) control.setAttribute?.('aria-keyshortcuts', label);
  else control.removeAttribute?.('aria-keyshortcuts');
  if (control.dataset.shortcutTitle) control.title = control.dataset.shortcutTitle
    .replace(`(${key})`, `(${label})`).replace(`(${key} or `, `(${label} or `);
  const badge = control.querySelector?.('.panel-key, .ab-key');
  if (badge) {
    // A compact keycap leaves room for charges. The accessible shortcut
    // and the tooltip keep the full name of the modifier.
    badge.textContent = label && badge.classList?.contains('ab-key') ? label.replace(/^Shift\+/, '⇧') : label;
    badge.hidden = !label;
  }
}

export function keyboardBlocked(ui, game, allowModal = false) {
  const menu = ui?.el?.contextMenu;
  return !!((ui?.modal && (!allowModal || ui.modal.locked)) || ui?._cardOpen || ui?.cmdSearch?.isOpen?.() || game.story?.scene || game.pvpScene ||
    (menu && !menu.classList.contains('hidden')));
}

/** Handles one discrete command. Text entry, browser shortcuts and foreground
 *  windows keep their own keys. Held movement is handled by MovePad. */
export function handleGameShortcut(e, game, ui) {
  if (e.defaultPrevented || e.isComposing || e.ctrlKey || e.metaKey || e.altKey) return false;
  // Shift with Minus or Equal still belongs to the desktop action bar.
  if (!e.shiftKey && ui.worldZoom && (e.key === '-' || e.key === '=' || e.key === '+')) {
    if (typing(e.target) || keyboardBlocked(ui, game) || game.photoMode || game.cine?.held || game.cine?.intro || game.aim) return false;
    e.preventDefault();
    ui.worldZoom.step(e.key === '-' ? -1 : 1);
    return true;
  }
  if (e.key === 'Tab') {
    if (ui.cmdSearch?.isOpen?.()) return keepTabInDialog(e, ui.cmdSearch.el?.querySelector('.cs-box'));
    if (ui.modal) {
      const menu = ui.el?.contextMenu;
      if (ui._cardOpen || (menu && !menu.classList.contains('hidden'))) return false;
      return keepTabInDialog(e, ui.el?.modalWindow);
    }
  }
  if (e.repeat) {
    // Holding Enter on an amount button must not also activate its new confirmation.
    if (e.key !== 'Enter' || !ui.modal?.sacrificeShortcut || typing(e.target) || keyboardBlocked(ui, game, true)) return false;
    e.preventDefault();
    return true;
  }
  if (e.key === 'Escape') {
    if (!closeTopWindow(ui) && (typing(e.target) || keyboardBlocked(ui, game) || game.photoMode || !game.cancelManualTravel?.())) return false;
    e.preventDefault();
    return true;
  }
  const key = e.key.toLowerCase();
  const chord = shortcutChord(e);
  const bound = keyOwner(game.shortcutBindings, chord);
  const shortcut = bound?.toLowerCase() || '';
  const gearShortcut = shortcut === REFINE_SHORTCUT.toLowerCase() || shortcut === ENCHANT_SHORTCUT.toLowerCase()
    || shortcut === SACRIFICE_SHORTCUT.toLowerCase();
  const dialog = ui.modal;
  const bankShortcut = dialog?.kind === 'bank' && dialog.bankShortcut;
  const gearSwitch = gearShortcut && (dialog?.gearUpgrade || dialog?.gearOverview);
  const sacrificeShortcut = dialog?.sacrificeShortcut;
  if (typing(e.target) || keyboardBlocked(ui, game, bankShortcut || gearSwitch || sacrificeShortcut) || game.photoMode) return false;
  if (sacrificeShortcut) {
    if (e.shiftKey || !sacrificeShortcut(key, e.target)) return false;
    e.preventDefault();
    return true;
  }
  if (bankShortcut) {
    const deposit = DEPOSIT_LOOT_SHORTCUT.toLowerCase();
    const raw = chord.toLowerCase();
    const scoped = shortcut === deposit ? deposit : raw === deposit ? '' : raw;
    if (!bankShortcut(scoped, e.target)) return false;
    e.preventDefault();
    return true;
  }

  if (!dialog && game.jobClass === 'merchant' && (e.code === 'Backquote' || key === '`')) {
    e.preventDefault();
    game.cycleCompanionCommand(e.shiftKey ? -1 : 1);
    return true;
  }
  if (!dialog && ui._partChooser?.shortcut?.(bound)) {
    e.preventDefault();
    return true;
  }
  if (!dialog && ui.triggerDeskShortcut?.(e, bound)) return true;
  const slot = slotOfKey(e, bound);
  if (slot >= 0) {
    e.preventDefault();
    ui.quickBar.tap(slot);
    return true;
  }

  const control = e.target?.closest?.('button, a, summary, [role="button"], [role="tab"], [tabindex]');
  if (key === 'tab' && (e.shiftKey || control || e.target?.closest?.('#sidepanel, #chatbox, #ability-bar'))) return false;
  if (key === ' ') {
    if (e.shiftKey || control) return false;
    e.preventDefault();
    const action = game.player.action;
    // Protect the approach to a living target and the hand-off after a kill.
    if ((action?.type === 'attack' && action.npc?.alive) || (game.autoBattle && game._autoRetarget)) return true;
    handsOn(game);
    game.interact();
    return true;
  }

  const view = panelKeys[shortcut];
  const run = actionByKey.get(shortcut);
  if (!view && !run && !ABILITY_KEYS.includes(shortcut)) return false;
  if (shortcut === 'b' && vehiclePassive(game.jobClass)) return false;

  e.preventDefault();
  if (activePlay.has(shortcut)) handsOn(game);
  if (view) ui.showPanelView(view);
  else if (run) run(game, ui, e);
  else game.activateAbilityKey(shortcut);
  return true;
}

export function openKeyboardControls(ui, { focusSearch = false } = {}) {
  ui.openModal('Keyboard controls', (body) => {
    const game = ui.game;
    const mounted = vehiclePassive(game?.jobClass);
    const groups = KEYBOARD_GROUPS.map(([title, rows]) => [title, mounted && title === 'Combat'
      ? rows.map(row => row[0] === 'Abilities' ? row.filter(key => key !== 'B') : row) : rows]);
    const assignable = [...REBINDABLE_KEYS].filter(([key]) => !mounted || key !== 'B');
    const slots = game && quickbarOf(game).flatMap((id, index) => id ? [[QB_ACTIONS[id].label, QUICK_SLOT_KEYS[index]]] : []);
    if (slots?.length) groups.push(['Your quick actions', slots]);
    body.innerHTML = `<div class="keyboard-guide-tools">
      <label class="keyboard-guide-search">Find a shortcut <input type="search" placeholder="Try bank, refine or Shift+M" autocomplete="off"></label>
      <label class="keyboard-guide-potion"><span id="keyboard-potion-label">Combat potion (<span data-binding="${COMBAT_POTION_SHORTCUT}">${shortcutLabel(game?.shortcutBindings, COMBAT_POTION_SHORTCUT)}</span>)</span><select aria-labelledby="keyboard-potion-label">
        <option value="">Choose a potion</option>
        ${POTION_IDS.filter(isCombatPotion).map((id) => `<option value="${id}">${POTIONS[id].name}</option>`).join('')}
      </select></label>
      <details class="key-settings"><summary>Change hotkeys</summary><div class="key-settings-controls">
        <label>Action <select>${assignable.map(([key, label]) => `<option value="${key}">${label} (${key})</option>`).join('')}</select></label>
        <button type="button" class="key-settings-capture">Change key</button>
        <button type="button" class="key-settings-reset">Reset defaults</button>
      </div><p class="key-settings-status" role="status" hidden></p></details>
    </div><p class="keyboard-guide-empty" role="status" hidden>No matching shortcuts.</p>`
      + '<div class="keyboard-guide">' + groups.map(([heading, rows]) =>
      `<section><h3>${heading}</h3><dl>${rows.map(([label, ...keys]) =>
        `<div><dt>${label}</dt><dd>${keys.map((key) => `<kbd${REBINDABLE_KEYS.has(key) && (heading !== 'Bank' && heading !== 'Shop and A-Worthy Monument' || key === DEPOSIT_LOOT_SHORTCUT) && game ? ` data-binding="${key}"` : ''}>${key}</kbd>`).join('')}</dd></div>`
      ).join('')}</dl></section>`
    ).join('') + '</div>';

    const search = body.querySelector?.('.keyboard-guide-search input');
    if (!search) return;
    const sections = [...body.querySelectorAll('.keyboard-guide section')];
    const empty = body.querySelector('.keyboard-guide-empty');
    const filter = () => {
      const words = search.value.toLowerCase().trim().replace(/\s*\+\s*/g, '+').split(/\s+/);
      let found = false;
      for (const section of sections) {
        const heading = section.querySelector('h3').textContent;
        let matches = false;
        for (const row of section.querySelectorAll('dl > div')) {
          const keys = [...row.querySelectorAll('kbd')].map((key) => key.textContent).join(' ');
          const text = `${heading} ${row.firstElementChild.textContent} ${keys}`.toLowerCase();
          row.hidden = !words.every((word) => text.includes(word));
          if (!row.hidden) matches = true;
        }
        section.hidden = !matches;
        if (matches) found = true;
      }
      empty.hidden = found;
    };
    search.addEventListener('input', filter);
    const potion = body.querySelector('.keyboard-guide-potion select');
    potion.value = game.combatPotionShortcut || '';
    potion.addEventListener('change', () => {
      game.combatPotionShortcut = isCombatPotion(potion.value) ? potion.value : null;
      game.saveSoon = true;
    });
    const editor = body.querySelector('.key-settings');
    const choose = editor.querySelector('select');
    const capture = editor.querySelector('.key-settings-capture');
    const reset = editor.querySelector('.key-settings-reset');
    const status = editor.querySelector('.key-settings-status');
    const tell = (message) => { status.textContent = message; status.hidden = !message; };
    let listening = false;
    const refresh = () => {
      for (const node of body.querySelectorAll('[data-binding]')) node.textContent = shortcutLabel(game.shortcutBindings, node.dataset.binding);
      for (const option of choose.options) option.textContent = `${REBINDABLE_KEYS.get(option.value)} (${shortcutLabel(game.shortcutBindings, option.value)})`;
      capture.textContent = listening ? 'Press a key…' : `Change ${shortcutLabel(game.shortcutBindings, choose.value)}`;
      filter();
    };
    capture.addEventListener('click', () => { listening = true; tell('Press a letter or digit with or without Shift, or press semicolon.'); refresh(); });
    capture.addEventListener('blur', () => { if (listening) { listening = false; tell(''); refresh(); } });
    capture.addEventListener('keydown', (event) => {
      if (!listening || event.key === 'Tab' || event.isComposing || event.repeat) return;
      event.preventDefault(); event.stopPropagation();
      if (event.key === 'Escape') { listening = false; tell(''); refresh(); return; }
      if (event.key === 'Shift') return;
      const key = shortcutChord(event);
      const error = event.ctrlKey || event.metaKey || event.altKey
        ? 'Use only Shift as a modifier.' : setShortcutBinding(game, choose.value, key);
      listening = !!error;
      tell(error || `Assigned ${key}.`); refresh();
    });
    choose.addEventListener('change', () => { tell(''); refresh(); });
    reset.addEventListener('click', () => { resetShortcutBindings(game); tell('Default hotkeys restored.'); refresh(); });
    refresh();
    if (focusSearch) search.focus({ preventScroll: true });
  });
}
