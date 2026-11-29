// The selected amount is shared across stations and lasts for the session.
// Station-wide actions make everything they can regardless of this choice.
import { COOKING } from '../game/skilling.js';
import { makeCap } from '../game/autoprocess.js';

const PRESETS = [1, 5, 10];
const number = new Intl.NumberFormat('en-GB');

/** The amount picked: a whole number, or Infinity for all. */
export const makeQtyOf = (game) => (game.makeQty > 0 ? game.makeQty : Infinity);

export function makeInputs(kind, recipe) {
  if (kind === 'cook') return COOKING[recipe] ? [{ id: recipe, qty: 1 }] : [];
  if (kind === 'smith') return [{ id: recipe.bar, qty: recipe.barCount }];
  if (kind === 'recipe') return recipe.inputs.map(([id, qty]) => ({ id, qty }));
  return recipe.inputs;
}

export function makeLabel(game, max, verb = 'Make') {
  if (max <= 0) return 'Unavailable';
  const limit = makeQtyOf(game);
  if (limit === Infinity) return `${verb} all`;
  const q = makeCap({ limit });
  return `${verb} ${q > max ? 'up to ' : ''}${number.format(q)}`;
}

export function makeQtyRow(game, redraw) {
  const wrap = document.createElement('div');
  wrap.className = 'trade-amounts recipe-amounts';
  const title = document.createElement('b');
  title.textContent = 'Batches';
  const row = document.createElement('div');
  row.className = 'trade-chips';
  row.setAttribute('role', 'group');
  row.setAttribute('aria-label', 'Batches');
  const controls = new Map();
  for (const [value, label] of [...PRESETS.map((n) => [n, String(n)]), [Infinity, 'All'], ['custom', 'Custom']]) {
    const control = document.createElement('button');
    control.type = 'button';
    control.textContent = label;
    controls.set(value, control);
    row.append(control);
  }

  const form = document.createElement('form');
  form.className = 'recipe-quantity-form';
  form.hidden = true;
  form.innerHTML = '<label>Number of batches <input type="number" inputmode="numeric" min="1" step="1" required enterkeyhint="done"></label>'
    + '<button type="submit">Set amount</button>';
  const input = form.querySelector('input');
  input.max = String(makeCap({}));
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const n = Number(input.value);
    if (Number.isSafeInteger(n) && n > 0) {
      set(n);
      controls.get(PRESETS.includes(n) ? n : 'custom').focus({ preventScroll: true });
    }
  });

  function updateControls() {
    const q = makeQtyOf(game);
    const selected = controls.has(q) ? q : 'custom';
    for (const [value, control] of controls) control.setAttribute('aria-pressed', String(value === selected));
    controls.get('custom').textContent = selected === 'custom' ? `Custom (${number.format(q)})` : 'Custom';
  }
  function set(n) {
    game.makeQty = n;
    form.hidden = true;
    controls.get('custom').setAttribute('aria-expanded', 'false');
    updateControls();
    redraw();
  }

  for (const [value, control] of controls) {
    control.addEventListener('click', () => {
      if (value !== 'custom') { set(value); return; }
      const q = makeQtyOf(game);
      input.value = Number.isFinite(q) ? String(q) : '';
      form.hidden = false;
      control.setAttribute('aria-expanded', 'true');
      input.focus();
    });
  }
  form.id = 'station-batch-form';
  controls.get('custom').setAttribute('aria-controls', form.id);
  controls.get('custom').setAttribute('aria-expanded', 'false');
  wrap.append(title, row, form);
  updateControls();
  return wrap;
}
