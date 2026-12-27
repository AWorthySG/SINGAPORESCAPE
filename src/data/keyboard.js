// The keyboard guide and Compendium share these labels and keycaps.
const panels = [
  ['1', 'inventory', 'Bag'], ['2', 'skills', 'Skills'], ['3', 'combat', 'Active skills'],
  ['4', 'quests', 'Quests'], ['5', 'settings', 'Settings'],
  ['6', 'equipment', 'Gear'], ['7', 'prayer', 'Blessings'],
  ['8', 'stats', 'Combat stats'], ['9', 'story', 'Story'], ['0', 'achievements', 'Awards'],
];

export const PANEL_SHORTCUTS = Object.fromEntries(panels.map(([key, view]) => [view, key]));
export const ABILITY_KEYS = ['z', 'x', 'c', 'v', 'b'];
export const CLASS_TECHNIQUE_SHORTCUT = 'Shift+Z';
export const AWORTHY_RESOLVE_SHORTCUT = 'Shift+V';
export const EQUIP_BEST_SHORTCUT = 'Shift+B';
export const REFINE_SHORTCUT = 'Shift+R';
export const ENCHANT_SHORTCUT = 'Shift+X';
export const SACRIFICE_SHORTCUT = 'Shift+C';
export const LOCAL_MAP_SHORTCUT = 'Shift+M';
export const BOSS_FINDER_SHORTCUT = 'Shift+T';
export const BOSS_PART_KEYS = ['Shift+J', 'Shift+K', 'Shift+N'];
export const BOSS_DETAILS_KEY = ';';
export const IMPROVE_GEAR_SHORTCUT = 'Shift+I';
export const COMBAT_POTION_SHORTCUT = 'Shift+F';
export const REACTION_SHORTCUT = 'Shift+H';
export const STEP_SHORTCUT = 'Shift+Y';
export const DEPOSIT_LOOT_SHORTCUT = 'Shift+L';
export const BANK_AMOUNT_SHORTCUTS = { 1: 1, 5: 5, X: 10, A: Infinity };

export const KEYBOARD_GROUPS = [
  ['Navigation', [
    ['Move', 'W A S D', 'Arrow keys'], ['Search commands', '/', 'Ctrl / ⌘ + K'],
    ['Open or fold the side panel', 'I'], ['Open world map', 'M'],
    ['Open the map centred on you', LOCAL_MAP_SHORTCUT], ['Open Boss Finder', BOSS_FINDER_SHORTCUT],
    ['Travel to the selected point on the terrain map', 'Enter'],
    ['Close the top window or cancel your route', 'Esc'], ['Take a postcard', 'O'],
  ]],
  ['Panels', panels.map(([key, , label]) => [label, key])],
  ['Mouse and desktop', [
    ['Zoom the world', 'Wheel', '− / ='], ['Pan the view', 'Middle drag'], ['Reset zoom and centre', 'Middle click'],
    ['Show nearby drops and resources', 'Hold Alt'],
    ['Use or equip once', 'Click or double-click'], ['Toggle item types', 'Ctrl / ⌘ + click'],
    ['Select a range in the Bag', 'Shift + click'], ['Select filtered items in the Bag', 'Ctrl / ⌘ + A'],
    ['Desktop action bar', 'Shift + 1–0, − or ='],
  ]],
  ['Combat', [
    ['Timed guard, interrupt or counter', REACTION_SHORTCUT], ['Dodge step', STEP_SHORTCUT],
    ['Target boss armour', BOSS_PART_KEYS[0]], ['Target boss weapon', BOSS_PART_KEYS[1]],
    ['Target boss special source', BOSS_PART_KEYS[2]], ['Boss part details', BOSS_DETAILS_KEY],
    ['Attack nearest enemy', 'G'], ['Next enemy (while focused on the world)', 'Tab'],
    ['Merchant companions · next / previous command', 'Backtick', 'Shift+Backtick'],
    ['Use food or healing potion', 'F'], ['Toggle special attack', 'Q'],
    ['Drink assigned combat potion', COMBAT_POTION_SHORTCUT],
    ['Faith Burst', 'L'], ['Abilities', ...ABILITY_KEYS.map((key) => key.toUpperCase())],
    ['Class technique', CLASS_TECHNIQUE_SHORTCUT],
    ['A-Worthy Resolve (full armour set)', AWORTHY_RESOLVE_SHORTCUT],
  ]],
  ['Bank', [
    ['Deposit loot, keeping tools, coins and kept items', DEPOSIT_LOOT_SHORTCUT],
    ['Choose 1, 5, 10 or all for the focused stack', ...Object.keys(BANK_AMOUNT_SHORTCUTS)],
    ['Transfer the chosen amount of the focused stack', 'Enter'],
  ]],
  ['Quick actions', [
    ['Interact with the nearest target', 'E'],
    ['Interact outside an attack', 'Space'],
    ['Go to the nearest bank', 'Shift+E', 'N'], ['Go to the next quest step', 'Shift+Q', 'J'],
    ['Equip best in slot', EQUIP_BEST_SHORTCUT],
    ['Open Refine for focused gear or your weapon', REFINE_SHORTCUT],
    ['Open Enchant for focused gear or your weapon', ENCHANT_SHORTCUT],
    ['Open Sacrifice Gear for focused gear or your weapon', SACRIFICE_SHORTCUT],
    ['Open Improve worn gear', IMPROVE_GEAR_SHORTCUT],
    ['Open Life skills', 'Shift+G'], ['Toggle auto battle', 'T'], ['Toggle auto gather', 'Y'],
    ['Open Island phone', 'Shift+U'],
    ['Toggle auto quest', 'U'], ['Custom quick bar slots', 'Shift+1–6'],
    ['Teleport to Kampong Glam', 'K'], ['Teleport to your gravestone', 'R'],
    ['Pickpocket', 'P'], ['Hire a mercenary (Merchant)', 'H'], ['Show keyboard controls', '?'],
  ]],
  ['Sacrifice Gear', [
    ['Preview all matching gear, or the focused stack', 'A'],
    ['Preview one copy of the focused item', '1'],
    ['Confirm the preview', 'Enter', 'A (all)'],
  ]],
  ['Shop and A-Worthy Monument', [
    ['Choose a quantity on a focused shop item', '1', '5', 'X (10)', 'A (buy 100 or sell all)'],
    ['Buy or review the selected sale', 'Enter'],
    ['Point at a monument offering', '1', '5', 'X (10)', 'A (all)'],
  ]],
];

const chordPattern = /^(?:(?:Shift\+)?([A-Z0-9])|;)$/;
// Movement, browser shortcuts, dialog focus, the camera and opening this
// guide keep their own bindings. Bank amount keys belong to the bank window.
const reserved = new Set(['W', 'A', 'S', 'D', 'O']);
export const QUICK_SLOT_KEYS = Array.from({ length: 6 }, (_, index) => `Shift+${index + 1}`);
export const REBINDABLE_KEYS = new Map();
for (const [group, rows] of KEYBOARD_GROUPS) {
  if (group === 'Bank' || group === 'Sacrifice Gear' || group === 'Shop and A-Worthy Monument') continue;
  for (const [label, ...keys] of rows) for (const key of keys) {
    const match = key.match(chordPattern);
    if (!match || reserved.has(match[1])) continue;
    REBINDABLE_KEYS.set(key, label === 'Abilities' ? `Ability ${keys.indexOf(key) + 1}` : label);
  }
}
REBINDABLE_KEYS.set(DEPOSIT_LOOT_SHORTCUT, 'Deposit loot (bank)');
QUICK_SLOT_KEYS.forEach((key, i) => REBINDABLE_KEYS.set(key, `Quick action ${i + 1}`));

export function shortcutLabel(bindings, key) {
  if (bindings?.[key]) return bindings[key];
  // Keep older custom shortcuts that were already using one of these defaults.
  if ((key === AWORTHY_RESOLVE_SHORTCUT || key === CLASS_TECHNIQUE_SHORTCUT || key === REACTION_SHORTCUT || key === STEP_SHORTCUT
       || BOSS_PART_KEYS.includes(key))
      && Object.values(bindings || {}).includes(key)) return '';
  return key;
}

export function shortcutChord(event) {
  const shiftDigit = event.shiftKey && /^Digit([0-9])$/.exec(event.code || '');
  const key = (shiftDigit ? shiftDigit[1] : event.key || '').toUpperCase();
  return event.shiftKey && key !== '?' ? `Shift+${key}` : key;
}

export function keyOwner(bindings, key) {
  return Object.keys(bindings || {}).find((action) => bindings[action] === key)
    || (bindings?.[key] ? null : key);
}

export function validShortcutChord(key) {
  const match = typeof key === 'string' && key.match(chordPattern);
  return !!match && !reserved.has(match[1]);
}

export function readShortcutBindings(value) {
  const bindings = {};
  for (const key of REBINDABLE_KEYS.keys()) {
    const assigned = value?.[key];
    if (validShortcutChord(assigned) && assigned !== key
      && !(key === DEPOSIT_LOOT_SHORTCUT && Object.hasOwn(BANK_AMOUNT_SHORTCUTS, assigned))) bindings[key] = assigned;
  }
  // Validate the final set together, so moving one action out of the way and
  // then using its former key survives a reload regardless of input order.
  let conflicts;
  do {
    const byChord = new Map();
    conflicts = new Set();
    for (const key of REBINDABLE_KEYS.keys()) {
      const chord = shortcutLabel(bindings, key), other = byChord.get(chord);
      if (!chord) continue;
      if (other) { if (bindings[other]) conflicts.add(other); if (bindings[key]) conflicts.add(key); }
      else byChord.set(chord, key);
    }
    for (const key of conflicts) delete bindings[key];
  } while (conflicts.size);
  return bindings;
}

export function setShortcutBinding(game, action, key) {
  if (!REBINDABLE_KEYS.has(action) || !validShortcutChord(key)) return 'Choose a letter or digit with or without Shift, or the semicolon key. Movement and camera keys are reserved.';
  if (action === DEPOSIT_LOOT_SHORTCUT && Object.hasOwn(BANK_AMOUNT_SHORTCUTS, key)) return `${key} selects a quantity in the bank.`;
  const owner = keyOwner(game.shortcutBindings, key);
  if (owner !== action && REBINDABLE_KEYS.has(owner)) return `${key} is already assigned to ${REBINDABLE_KEYS.get(owner)}.`;
  const bindings = game.shortcutBindings ??= {};
  if (key === action) delete bindings[action]; else bindings[action] = key;
  game.saveSoon = true;
  game.bus?.emit('shortcuts');
  return '';
}

export function resetShortcutBindings(game) {
  game.shortcutBindings = {};
  game.saveSoon = true;
  game.bus?.emit('shortcuts');
}
