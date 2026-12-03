// The keyboard guide and Compendium share these labels and keycaps.
const panels = [
  ['1', 'inventory', 'Bag'], ['2', 'skills', 'Skills'], ['3', 'combat', 'Combat'],
  ['4', 'quests', 'Quest Journal'], ['5', 'settings', 'Settings'],
  ['6', 'equipment', 'Worn Equipment'], ['7', 'prayer', 'Blessings'],
  ['8', 'stats', 'Final Stats'], ['9', 'story', 'Story'], ['0', 'achievements', 'Achievements'],
];

export const PANEL_SHORTCUTS = Object.fromEntries(panels.map(([key, view]) => [view, key]));
export const ABILITY_KEYS = ['z', 'x', 'c', 'v', 'b'];
export const EQUIP_BEST_SHORTCUT = 'Shift+B';
export const REFINE_SHORTCUT = 'Shift+R';
export const ENCHANT_SHORTCUT = 'Shift+X';
export const LOCAL_MAP_SHORTCUT = 'Shift+M';
export const BOSS_FINDER_SHORTCUT = 'Shift+T';
export const IMPROVE_GEAR_SHORTCUT = 'Shift+I';
export const COMBAT_POTION_SHORTCUT = 'Shift+F';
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
  ['Combat', [
    ['Attack nearest enemy', 'G'], ['Next enemy (while focused on the world)', 'Tab'],
    ['Use food or healing potion', 'F'], ['Toggle special attack', 'Q'],
    ['Drink assigned combat potion', COMBAT_POTION_SHORTCUT],
    ['Faith Burst', 'L'], ['Abilities', ...ABILITY_KEYS.map((key) => key.toUpperCase())],
  ]],
  ['Bank', [
    ['Deposit loot, keeping tools, coins and kept items', DEPOSIT_LOOT_SHORTCUT],
    ['Choose 1, 5, 10 or all for the focused stack', ...Object.keys(BANK_AMOUNT_SHORTCUTS)],
    ['Transfer the chosen amount of the focused stack', 'Enter'],
  ]],
  ['Quick actions', [
    ['Interact with the nearest target', 'E', 'Space'],
    ['Go to the nearest bank', 'Shift+E', 'N'], ['Go to the next quest step', 'Shift+Q', 'J'],
    ['Equip best in slot', EQUIP_BEST_SHORTCUT],
    ['Open Refine for focused gear or your weapon', REFINE_SHORTCUT],
    ['Open Enchant for focused gear or your weapon', ENCHANT_SHORTCUT],
    ['Open Improve worn gear', IMPROVE_GEAR_SHORTCUT],
    ['Open Life skills', 'Shift+G'], ['Toggle auto battle', 'T'], ['Toggle auto gather', 'Y'],
    ['Toggle auto quest', 'U'], ['Custom quick bar slots', 'Shift+1–6'],
    ['Teleport to Kampong Glam', 'K'], ['Teleport to your gravestone', 'R'],
    ['Pickpocket', 'P'], ['Hire a mercenary (Merchant)', 'H'], ['Show keyboard controls', '?'],
  ]],
  ['Shop and Offering Shrine', [
    ['Point at an item to select a quantity', '1', '5', 'X (10)', 'A (all)'],
  ]],
];
