// Long item grids (the bank's hundreds of slots) kept between redraws.
// Every withdraw or deposit redraws the open window; rebuilding a few hundred
// slots each time meant new elements, new listeners and a fresh layout and
// paint of the whole grid (a fifth of a second on a phone). Instead each slot
// is kept under a key that changes whenever its look would (item, quality,
// amount), and only the slots that changed are swapped in place.
// Plain DOM calls only (firstChild, nextSibling, insertBefore, remove), so the
// tests drive it with stand-in nodes.

/** Slots kept by key: `get(key, make)` returns the element made for that key
 *  before, or makes one; `prune()` forgets every key not asked for since the
 *  last prune (an emptied slot, or an amount that changed). */
export function keyedSlots() {
  let kept = new Map(), used = new Map();
  return {
    get(key, make) {
      let el = used.get(key) || kept.get(key);
      if (!el) el = make();
      used.set(key, el);
      return el;
    },
    prune() { kept = used; used = new Map(); },
    get size() { return kept.size; },
  };
}

/** Lay `cells` (in order) into `grid`, moving only what has to: slots already
 *  in place stay untouched, ones not wanted any more are taken out and new
 *  ones are slotted in where they belong. */
export function placeSlots(grid, cells) {
  const want = new Set(cells);
  for (let n = grid.firstChild; n;) { const next = n.nextSibling; if (!want.has(n)) n.remove(); n = next; }
  let at = grid.firstChild;
  for (const c of cells) {
    if (c === at) at = at.nextSibling;
    else grid.insertBefore(c, at);
  }
}

const contents = new WeakMap(), viewports = new WeakMap();
const SHORT_LIST = 24;

/** Keep the row itself in the layout and tab order. Its artwork only needs
 *  building when the player is about to see or interact with it. */
export function deferSlotArt(row, show) { contents.set(row, show); }

function viewportAt(root) {
  let view = viewports.get(root);
  if (view) return view;
  const shelves = new Map(), nearby = new Set(), watching = new Set();
  const observer = new IntersectionObserver((entries) => {
    for (const { target, isIntersecting } of entries) {
      if (!watching.has(target)) continue;
      if (isIntersecting) nearby.add(target);
      else nearby.delete(target);
      contents.get(target)(isIntersecting || target === root.ownerDocument.activeElement);
    }
  }, { root, rootMargin: '180px 0px' });
  const show = (event) => {
    for (let node = event.target; node && node !== root; node = node.parentElement) {
      const paint = contents.get(node);
      if (paint) { paint(true); break; }
    }
  };
  const unwatch = (row) => {
    observer.unobserve(row);
    watching.delete(row);
    nearby.delete(row);
    // A floating Bag can change scroll containers in a single click. A
    // delayed removal from its previous viewport must not clear live art.
    if (!row.isConnected || root.contains(row)) contents.get(row)(false);
  };
  const dropRemoved = () => {
    for (const [scope, rows] of shelves) {
      if (root.contains(scope)) continue;
      for (const row of rows) unwatch(row);
      shelves.delete(scope);
    }
  };
  // The modal body is reused by every window. Drop detached lists when its
  // page changes, including rows that were already outside the viewport.
  const changes = new MutationObserver(dropRemoved);
  changes.observe(root, { childList: true });
  root.addEventListener('focusin', show);
  root.addEventListener('focusout', ({ target }) => {
    if (watching.has(target) && !nearby.has(target)) contents.get(target)(false);
  });
  root.addEventListener('pointerdown', show, true);
  view = {
    remember() {
      const mounted = [...shelves].filter(([scope]) => root.contains(scope));
      return () => {
        for (const [scope, rows] of mounted) {
          if (root.contains(scope)) view.update(scope, [...rows]);
        }
      };
    },
    // Codex "Show more" always appends. Keep all prior observations and
    // touch just the new page, however far the player has scrolled.
    append(scope, rows, start) {
      const active = shelves.get(scope);
      if (!active || active.size !== start || !active.has(rows[start - 1])) return false;
      for (let i = start; i < rows.length; i++) {
        const row = rows[i];
        if (!contents.has(row)) continue;
        active.add(row);
        watching.add(row);
        observer.observe(row);
      }
      return true;
    },
    update(scope, rows) {
      dropRemoved();
      const previous = shelves.get(scope);
      const small = rows.length <= SHORT_LIST;
      const next = new Set(small ? [] : rows);
      for (const row of previous || []) if (!next.has(row)) unwatch(row);
      if (!small) shelves.set(scope, next);
      else shelves.delete(scope);
      for (const row of rows) {
        if (small || nearby.has(row) || row === root.ownerDocument.activeElement) contents.get(row)(true);
        if (small || watching.has(row)) continue;
        watching.add(row);
        observer.observe(row);
      }
    },
  };
  viewports.set(root, view);
  return view;
}

/** The modal's Back action brings back its exact DOM. Restore only the list
 *  observers saved by that action, leaving other detached pages collectable. */
export function rememberViewportRows(root) { return viewports.get(root)?.remember(); }

/** Update a list's observed rows after a filter, inventory change or new page.
 *  The browser follows wrapped rows and responsive grids without a size estimate. */
export function showViewportRows(root, scope, rows) {
  const deferred = Array.from(rows).filter((row) => contents.has(row));
  if (!root || typeof IntersectionObserver !== 'function' || typeof MutationObserver !== 'function'
    || (deferred.length <= SHORT_LIST && !viewports.has(root))) {
    for (const row of deferred) contents.get(row)(true);
    return;
  }
  viewportAt(root).update(scope, deferred);
}

/** Wire the reserved thumbnail wells of newly added Codex rows. */
export function watchListArt(root, scope, paint, start = 0) {
  const rows = scope.querySelector('.cx-list')?.children || [];
  for (let i = start; i < rows.length; i++) {
    const row = rows[i];
    if (contents.has(row)) continue;
    const art = row.querySelector('[data-row-art]');
    if (!art) continue;
    let painted = false;
    deferSlotArt(row, (show) => {
      if (painted === show) return;
      painted = show;
      if (show) paint(row, art);
      else art.replaceChildren();
    });
  }
  if (start && viewports.get(root)?.append(scope, rows, start)) return;
  showViewportRows(root, scope, rows);
}
