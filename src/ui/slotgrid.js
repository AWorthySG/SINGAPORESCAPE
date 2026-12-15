import { requestGameFrame } from '../core/loop-controller.js';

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

/** A list drawn as a run of markup pieces (the Journal: a heading, one card
 *  per quest, the extras), kept between redraws. Each piece of `parts` whose
 *  markup is the same as last time keeps its nodes, with their listeners and
 *  any opened details; only the pieces that changed are made again, by
 *  `make(html)` (it returns their nodes), and everything is laid into `box` in
 *  order with placeSlots. `kept` is the `kept` the previous call returned
 *  (none: everything is made afresh). Returns that and the `fresh` pieces,
 *  `{ html, nodes }`, so the caller wires up only what is new. */
export function patchParts(box, parts, kept, make) {
  const pool = new Map();
  for (const part of kept || []) {
    if (!part.nodes.every((n) => n.parentNode === box)) continue;   // swapped out from elsewhere
    const same = pool.get(part.html);
    if (same) same.push(part); else pool.set(part.html, [part]);
  }
  const next = [], fresh = [];
  for (const html of parts) {
    if (!html) continue;
    let part = pool.get(html)?.shift();
    if (!part) fresh.push(part = { html, nodes: make(html) });
    next.push(part);
  }
  placeSlots(box, next.flatMap((part) => part.nodes));
  return { kept: next, fresh };
}

// The Bag has square buttons and an unlimited number of rows. Leave three
// extra rows on each side of the scrollport. Keep native Tab order across
// gaps by retaining both ends and the enabled neighbours of the focused
// button. A press can also outlive a scroll, especially on a touch screen.
export function bagPositions(order, slots, start, end, focused, pressed) {
  const positions = [];
  for (let i = start; i < end; i++) positions.push(i);
  const pin = i => {
    if (i >= 0 && i < order.length && (i < start || i >= end) && !positions.includes(i)) positions.push(i);
  };
  const enabled = (i, step) => {
    while (i >= 0 && i < order.length && !slots[order[i]]) i += step;
    pin(i);
  };
  enabled(0, 1);
  enabled(order.length - 1, -1);
  if (focused >= 0) {
    pin(focused);
    enabled(focused - 1, -1);
    enabled(focused + 1, 1);
  }
  pin(pressed);
  return positions.sort((a, b) => a - b);
}

/** Follow the actual responsive CSS columns and independent panel/window
 *  scrollports. The ordered list is refreshed by inventory changes only.
 *  Scrolling touches just the mounted subset, with no item search or sort. */
export function watchBagWindow(root, grid, visible, paint) {
  if (!root || !grid.getBoundingClientRect || typeof ResizeObserver !== 'function' ||
      typeof getComputedStyle !== 'function' || typeof requestAnimationFrame !== 'function') return null;
  let order, slots, layout, last, pressed, sample, queued = false, closed = false;
  const doc = grid.ownerDocument;
  function measure() {
    const style = getComputedStyle(grid);
    // CSS Grid exposes the resolved pixel tracks, even before any buttons
    // are placed. Fall back to normal flow if the browser cannot resolve them.
    const tracks = (style.gridTemplateColumns || '').split(/\s+/);
    if (!tracks.every(t => t.endsWith('px') && parseFloat(t) > 0)) return null;
    const width = Math.max(...tracks.map(parseFloat)), gap = parseFloat(style.rowGap);
    if (width < 44 || !Number.isFinite(gap)) return null;
    return { columns: tracks.length, height: width, pitch: width + gap };
  }
  function position(button) {
    if (!button || button.parentNode !== grid || !Number.isInteger(button._slotIndex)) return -1;
    return order[button._bagAt] === button._slotIndex ? button._bagAt : order.indexOf(button._slotIndex);
  }
  function draw(refresh = false) {
    if (closed || !order || !root.contains(grid) || !visible()) return;
    const viewport = root.clientHeight;
    if (layout === undefined) layout = measure();
    if (!layout || !viewport || order.length <= 48) {
      if (refresh || last !== null) {
        last = null;
        grid.style.gridTemplateRows = '';
        paint(order, null, 0, true);
      }
      return;
    }
    const { columns, height, pitch } = layout;
    const rect = root.getBoundingClientRect();
    const scale = rect.height / root.offsetHeight || 1;
    const offset = (rect.top - grid.getBoundingClientRect().top) / scale + root.clientTop;
    const rows = Math.ceil(order.length / columns);
    const first = Math.max(0, Math.min(rows - Math.ceil(viewport / pitch), Math.floor(offset / pitch)) - 3);
    const end = Math.max(0, Math.min(rows, Math.ceil((offset + viewport) / pitch) + 3));
    const focused = position(doc.activeElement), held = position(pressed);
    if (!refresh && last && layout === last.layout && first === last.first && end === last.end &&
        focused === last.focused && held === last.held) return;
    last = { layout, first, end, focused, held };
    const positions = bagPositions(order, slots, first * columns, Math.min(end * columns, order.length), focused, held);
    // Fixed tracks preserve the full scrollbar and the exact row of a
    // currently focused button, even after a jump to the other end.
    const tracks = `repeat(${rows}, ${height}px)`;
    if (grid.style.gridTemplateRows !== tracks) grid.style.gridTemplateRows = tracks;
    paint(order, positions, columns, refresh);
    // A menu-size preference can change the number of columns without
    // resizing either container. The pinned first item changes width then.
    if (sample !== grid.firstElementChild) {
      if (sample) observer.unobserve(sample);
      sample = grid.firstElementChild;
      if (sample) observer.observe(sample);
    }
  }
  function schedule() {
    if (queued || closed) return;
    queued = true;
    requestGameFrame(() => { queued = false; draw(); });
  }
  function resize() { layout = undefined; schedule(); }
  const observer = new ResizeObserver(resize);
  observer.observe(root);
  observer.observe(grid);
  function press(e) { pressed = e.target.closest?.('.inv-slot'); }
  function release() { if (pressed) { pressed = null; schedule(); } }
  function tab(e) { if (e.key === 'Tab' && queued) draw(); }
  root.addEventListener('scroll', schedule, { passive: true });
  grid.addEventListener('keydown', tab);
  grid.addEventListener('focusin', schedule);
  grid.addEventListener('focusout', schedule);
  grid.addEventListener('pointerdown', press, true);
  doc.addEventListener('pointerup', release, true);
  doc.addEventListener('pointercancel', release, true);
  return {
    root,
    update(indices, items) {
      order = indices;
      slots = items;
      draw(true);
    },
    close() {
      closed = true;
      observer.disconnect();
      root.removeEventListener('scroll', schedule);
      grid.removeEventListener('keydown', tab);
      grid.removeEventListener('focusin', schedule);
      grid.removeEventListener('focusout', schedule);
      grid.removeEventListener('pointerdown', press, true);
      doc.removeEventListener('pointerup', release, true);
      doc.removeEventListener('pointercancel', release, true);
      grid.style.gridTemplateRows = '';
    },
  };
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
    for (const { target, isIntersecting, boundingClientRect: box } of entries) {
      if (!watching.has(target)) continue;
      // A row that is no longer drawn at all (an empty box: its tab hidden,
      // the panel folded, the window closed) keeps its artwork. Letting it go
      // there emptied every Bag slot on each tab switch and rebuilt every
      // icon on the way back. A row scrolled out of view still lets go.
      if (!isIntersecting && box && !box.width && !box.height) continue;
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
