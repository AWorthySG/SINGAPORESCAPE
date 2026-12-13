import { itemIconSVG } from '../render/icons.js';

// Only common, single-item or inspection actions belong around the thumb.
// Keep discard, bulk use, offerings and salvage in the full list.
const QUICK = new Map([
  ['Wear', 'Wear'], ['Wield', 'Wield'], ['Wield in main hand', 'Main hand'],
  ['Wield in off-hand', 'Off-hand'], ['Compare', 'Compare'],
  ['Eat', 'Eat'], ['Drink', 'Drink'], ['Equip', 'Equip'], ['Load', 'Load'],
  ['Read', 'Read'], ['Light', 'Light'], ['Use for fishing', 'Use tackle'],
  ['Preview catches', 'Catches'], ['Bury one', 'Bury one'], ['Bury', 'Bury'],
  ['Where to get', 'Sources'], ['★ Add to favourites', 'Favourite'],
  ['Remove from favourites', 'Unfavourite'], ['Examine', 'Examine'],
]);

export function quickItemActions(ui, row, id) {
  if (!id || !ui._touchLayout?.matches) return;
  const options = [...row.children].filter(b => QUICK.has(b.textContent)).slice(0, 4);
  if (options.length < 3) return;
  const wheel = document.createElement('div');
  wheel.className = 'tc-wheel';
  for (const original of options) {
    const key = document.createElement('button');
    key.type = 'button';
    key.textContent = QUICK.get(original.textContent);
    key.setAttribute('aria-label', original.textContent);
    // Route through the existing slot and quality guard, even if the bag was
    // reorganised while this menu was open.
    key.onclick = event => {
      event.stopPropagation();
      original.click();
    };
    wheel.append(key);
  }
  const all = document.createElement('button');
  all.type = 'button';
  all.className = 'tc-all';
  all.setAttribute('aria-label', 'Show all item actions');
  all.innerHTML = itemIconSVG(id, 34) + '<span>All</span>';
  all.onclick = event => {
    event.stopPropagation();
    row.classList.remove('tc-shortcuts');
    wheel.remove();
    ui._placeItemPopup(ui.el.tooltip, ui._itemAnchor);
    row.querySelector('button')?.focus({ preventScroll: true });
  };
  wheel.append(all);
  row.prepend(wheel);
  row.classList.add('tc-shortcuts');
}
