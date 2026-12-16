const orders = { level: 'By level', name: 'A to Z', xp: 'Highest XP' };
const options = (items, current) => Object.entries(items).map(([id, label]) =>
  `<option value="${id}"${id === current ? ' selected' : ''}>${label}</option>`).join('');

// Fish, resources and products share search, sort and keyboard behaviour.
// State belongs to the guide view so a visit to an item's page preserves it.
export function mountGallery(ui, body, view, { label, searchBy, plural, filters, render, snapshot, hint = '' }) {
  const { game } = ui, skill = view.skill;
  const state = view.catalogue ||= { text: '', filter: 'all', order: 'level' };
  body.insertAdjacentHTML('beforeend', `<section class="sg-gallery" aria-label="${label}">
    <div class="sg-gallery-controls">
      <input type="search" aria-label="Search by ${searchBy}" placeholder="${searchBy}…">
      <select aria-label="Filter ${plural}">${options(filters, state.filter)}</select>
      <select aria-label="Sort ${plural}">${options(orders, state.order)}</select>
    </div>
    ${hint ? `<p class="sg-gallery-hint">${hint}</p>` : ''}
    <div data-gallery-results>${render(state)}</div></section>`);
  const panel = body.querySelector('.sg-gallery');
  const search = panel.querySelector('input'), [filter, order] = panel.querySelectorAll('select');
  const results = panel.querySelector('[data-gallery-results]');
  search.value = state.text;
  const redraw = (changed = false) => {
    const active = body.ownerDocument.activeElement;
    const focused = results.contains(active) && active.dataset.item;
    results.innerHTML = render(state, changed);
    if (focused) (results.querySelector(`[data-item="${focused}"]`) || filter).focus({ preventScroll: true });
  };
  search.addEventListener('input', () => { state.text = search.value; state.shown = 0; redraw(); });
  filter.addEventListener('change', () => { state.filter = filter.value; state.shown = 0; redraw(); });
  order.addEventListener('change', () => { state.order = order.value; redraw(); });
  results.addEventListener('click', e => {
    const more = e.target.closest('[data-gallery-more]');
    if (more) {
      const count = results.querySelectorAll('[data-item]').length;
      state.shown = count + Number(more.dataset.galleryMore);
      redraw();
      results.querySelectorAll('[data-item]')[count]?.focus({ preventScroll: true });
    } else if (e.target.closest('[data-reset-gallery]')) {
      state.text = search.value = '';
      state.filter = filter.value = 'all';
      state.shown = 0;
      redraw();
      search.focus();
    }
  });
  // Skills keep running behind the guide. Avoid replacing cards each tick.
  const stamp = () => [game.skills.level(skill), game.skills.xpAtLevel?.(skill, 1, skill === 'agility' ? 'course' : 'resource'),
    game.isNight?.(), snapshot()].join('|');
  let previous = stamp();
  if (ui.modal) ui.modal.syncLifeAuto = () => {
    if (!body.contains(panel)) return;
    const current = stamp();
    if (current !== previous) { previous = current; redraw(true); }
  };
}
