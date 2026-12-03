// Gameplay shortcuts and the in-game reference share the same bindings.
import { handsOn } from '../game/playbalance.js';
import { isCombatPotion, quickUse, useAssignedCombatPotion } from '../game/quickuse.js';
import { QB_ACTIONS, quickbarOf, runQuickAction } from '../game/quickbar.js';
import { POTIONS, POTION_IDS } from '../data/trades.js';
import { slotOfKey, typing } from './quickbar.js';
import { closeTopWindow, keepTabInDialog } from './windowease.js';

import {
  ABILITY_KEYS, BOSS_FINDER_SHORTCUT, COMBAT_POTION_SHORTCUT, ENCHANT_SHORTCUT, EQUIP_BEST_SHORTCUT, IMPROVE_GEAR_SHORTCUT,
  KEYBOARD_GROUPS, LOCAL_MAP_SHORTCUT, PANEL_SHORTCUTS, REFINE_SHORTCUT,
} from '../data/keyboard.js';

const panelKeys = Object.fromEntries(Object.entries(PANEL_SHORTCUTS).map(([view, key]) => [key, view]));
const bank = (g, ui) => runQuickAction(g, 'bank', ui);
const quest = (g, ui) => runQuickAction(g, 'quest', ui);
const actions = {
  g: (g) => g.attackNearest(),
  tab: (g) => g.nextTarget(),
  f: (g) => quickUse(g),
  [COMBAT_POTION_SHORTCUT.toLowerCase()]: (g) => useAssignedCombatPotion(g),
  q: (g) => g.toggleSpec(),
  l: (g) => g.prayerBurst(),
  e: (g) => g.interact(),
  p: (g) => g.pickpocketNearest(),
  h: (g) => { if (g.jobClass === 'merchant') g.hireMercenary(); },
  t: (g) => g.toggleAutoBattle(),
  y: (g) => g.toggleAutoGather(),
  u: (g) => g.toggleAutoQuest(),
  'shift+g': (_g, ui) => ui.openLifeSkills(),
  'shift+q': quest, j: quest,
  'shift+e': bank, n: bank,
  [EQUIP_BEST_SHORTCUT.toLowerCase()]: (g) => g.equipBest(),
  [REFINE_SHORTCUT.toLowerCase()]: (_g, ui, e) => ui.openGearShortcut('refine', e.target),
  [ENCHANT_SHORTCUT.toLowerCase()]: (_g, ui, e) => ui.openGearShortcut('enchant', e.target),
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
const activePlay = new Set([...ABILITY_KEYS, 'f', 'g', 'q', 'l', 'e', 'p', COMBAT_POTION_SHORTCUT.toLowerCase()]);

export function keyboardBlocked(ui, game, allowModal = false) {
  const menu = ui?.el?.contextMenu;
  return !!((ui?.modal && (!allowModal || ui.modal.locked)) || ui?._cardOpen || ui?.cmdSearch?.isOpen?.() || game.story?.scene ||
    (menu && !menu.classList.contains('hidden')));
}

/** Handles one discrete command. Text entry, browser shortcuts and foreground
 *  windows keep their own keys. Held movement is handled by MovePad. */
export function handleGameShortcut(e, game, ui) {
  if (e.defaultPrevented || e.isComposing || e.ctrlKey || e.metaKey || e.altKey) return false;
  if (e.key === 'Tab') {
    if (ui.cmdSearch?.isOpen?.()) return keepTabInDialog(e, ui.cmdSearch.el?.querySelector('.cs-box'));
    if (ui.modal) {
      const menu = ui.el?.contextMenu;
      if (ui._cardOpen || (menu && !menu.classList.contains('hidden'))) return false;
      return keepTabInDialog(e, ui.el?.modalWindow);
    }
  }
  if (e.repeat) return false;
  if (e.key === 'Escape') {
    if (!closeTopWindow(ui) && (typing(e.target) || keyboardBlocked(ui, game) || game.photoMode || !game.cancelManualTravel?.())) return false;
    e.preventDefault();
    return true;
  }
  const key = e.key.toLowerCase();
  const shortcut = key === ' ' ? 'e' : e.shiftKey && key !== '?' ? `shift+${key}` : key;
  const gearShortcut = shortcut === REFINE_SHORTCUT.toLowerCase() || shortcut === ENCHANT_SHORTCUT.toLowerCase();
  const dialog = ui.modal;
  const bankShortcut = dialog?.kind === 'bank' && dialog.bankShortcut;
  const gearSwitch = gearShortcut && (dialog?.gearUpgrade || dialog?.gearOverview);
  if (typing(e.target) || keyboardBlocked(ui, game, bankShortcut || gearSwitch) || game.photoMode) return false;
  if (bankShortcut) {
    if (!bankShortcut(shortcut, e.target)) return false;
    e.preventDefault();
    return true;
  }

  const slot = slotOfKey(e);
  if (slot >= 0) {
    e.preventDefault();
    ui.quickBar.tap(slot);
    return true;
  }

  const control = e.target?.closest?.('button, a, summary, [role="button"], [role="tab"], [tabindex]');
  if ((key === 'tab' && (e.shiftKey || control || e.target?.closest?.('#sidepanel, #chatbox, #ability-bar'))) ||
      (key === ' ' && (e.shiftKey || control))) return false;

  const view = panelKeys[shortcut];
  const run = actionByKey.get(shortcut);
  if (!view && !run && !ABILITY_KEYS.includes(shortcut)) return false;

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
    const groups = [...KEYBOARD_GROUPS];
    const slots = game && quickbarOf(game).flatMap((id, index) => id ? [[QB_ACTIONS[id].label, `Shift+${index + 1}`]] : []);
    if (slots?.length) groups.push(['Your quick actions', slots]);
    body.innerHTML = `<div class="keyboard-guide-tools">
      <label class="keyboard-guide-search">Find a shortcut <input type="search" placeholder="Try bank, refine or Shift+M" autocomplete="off"></label>
      <label class="keyboard-guide-potion"><span id="keyboard-potion-label">Combat potion (${COMBAT_POTION_SHORTCUT})</span><select aria-labelledby="keyboard-potion-label">
        <option value="">Choose a potion</option>
        ${POTION_IDS.filter(isCombatPotion).map((id) => `<option value="${id}">${POTIONS[id].name}</option>`).join('')}
      </select></label>
    </div><p class="keyboard-guide-empty" role="status" hidden>No matching shortcuts.</p>`
      + '<div class="keyboard-guide">' + groups.map(([heading, rows]) =>
      `<section><h3>${heading}</h3><dl>${rows.map(([label, ...keys]) =>
        `<div><dt>${label}</dt><dd>${keys.map((key) => `<kbd>${key}</kbd>`).join('')}</dd></div>`
      ).join('')}</dl></section>`
    ).join('') + '</div>';

    const search = body.querySelector?.('.keyboard-guide-search input');
    if (!search) return;
    const sections = [...body.querySelectorAll('.keyboard-guide section')];
    const empty = body.querySelector('.keyboard-guide-empty');
    search.addEventListener('input', () => {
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
    });
    const potion = body.querySelector('.keyboard-guide-potion select');
    potion.value = game.combatPotionShortcut || '';
    potion.addEventListener('change', () => {
      game.combatPotionShortcut = isCombatPotion(potion.value) ? potion.value : null;
      game.saveSoon = true;
    });
    if (focusSearch) search.focus({ preventScroll: true });
  });
}
