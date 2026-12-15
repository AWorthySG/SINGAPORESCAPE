// Small interface effects shared by the windows: numbers that count up, a
// fading copy of a window as it closes, the accessibility settings applied to
// the page, and painted icons placed inline in a label. Everything here falls
// back to doing nothing (or setting the final text) when there is no DOM, as
// in the headless tests, or when the player has asked for less motion.
import { requestGameFrame, setGameTimeout, gameNow, realNow } from '../core/loop-controller.js';

// Measure actual drawing, including synchronous tick listeners. A draw may
// emit another event, in which case its time is already in the outer sample.
export function drawHud(ui, draw) {
  const stats = ui.game?.performanceStats;
  if (!stats?.hud || ui._timingHud) return draw();
  ui._timingHud = true;
  const start = realNow();
  try { return draw(); }
  finally {
    ui._timingHud = false;
    stats.hud(realNow() - start);
  }
}

/** Only for drawing from current state. Log entries, XP accounting and
 *  player choices still receive every event during background simulation. */
export function onRedraw(ui, event, draw, urgent = false) {
  ui.game.bus.on(event, () => {
    if ((ui.game.backgroundProgress || ui._replayDraws) && ui._coalesce) ui._coalesce(draw, draw, urgent);
    else drawHud(ui, draw);
  });
}


/** True when the browser or Settings > Reduce motion asks for stillness. */
export function motionReduced() {
  if (typeof document === 'undefined') return true;
  if (document.body?.classList.contains('reduce-motion')) return true;
  try { return !!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches; } catch { return false; }
}

/** Put the accessibility settings on the page as classes the stylesheet reads.
 *  Returns a short signature so callers can skip work when nothing changed. */
export function applyAccessibility(game) {
  const sig = `${!!game?.colourBlind}|${!!game?.reduceMotion}`;
  const body = typeof document !== 'undefined' ? document.body : null;
  if (!body) return sig;
  body.classList.toggle('cb-safe', !!game?.colourBlind);
  body.classList.toggle('reduce-motion', !!game?.reduceMotion);
  return sig;
}

/** Show `text` in `el`, editing its one text node in place when it has one.
 *  Setting textContent swaps the node for a new one, a change to the page's
 *  structure: the stylesheet's :has() rules then make the browser restyle the
 *  whole HUD (about 5 ms on a mid-range phone, on every counter step or
 *  cooldown tick). Editing the text itself restyles nothing. Empty text still
 *  goes through textContent, so :empty rules see the element as before. */
export function setText(el, text) {
  if (!el) return;
  const s = String(text);
  const t = el.firstChild;
  if (s && t && t.nodeType === 3 && t === el.lastChild) { if (t.data !== s) t.data = s; return; }
  if (String(el.textContent) !== s) el.textContent = text;
}

// Setting an attribute to the value it already has (`el.hidden = true` on a
// hidden element, the same aria-pressed again) still counts as a change to the
// browser: it restyles the element, and through the stylesheets' :has() rules
// often the whole HUD. The HUD's tick redraws set most things to what they
// already were, so these write only when the value is new.

/** Hide or show `el`, touching it only when that changes. */
export function setHidden(el, hidden) {
  if (el && el.hidden !== !!hidden) el.hidden = !!hidden;
}

/** Set attribute `name` to `value` only when it differs. */
export function setAttr(el, name, value) {
  if (!el) return;
  const v = String(value);
  if (el.getAttribute(name) !== v) el.setAttribute(name, v);
}

/** Set one inline style property only when it differs from what is there. */
export function setStyle(el, prop, value) {
  if (!el) return;
  const v = String(value);
  if (el.style[prop] !== v) el.style[prop] = v;
}

// The last number each counter showed, so a window that redraws (the shop
// after a sale) counts from where it was rather than from zero.
const shown = new Map();

/** Show `to` in `el`, counting up (or down) from the last value shown under
 *  `key`. `fmt` turns a number into text. The first time a key is seen the
 *  number simply appears, unless `from` is given. */
export function countUp(el, key, to, fmt = (n) => String(n), from) {
  if (!el) return;
  const start = from ?? (shown.has(key) ? shown.get(key) : to);
  shown.set(key, to);
  if (start === to || motionReduced() || typeof requestAnimationFrame !== 'function') { setText(el, fmt(to)); return; }
  const t0 = gameNow();
  const dur = Math.min(700, 250 + Math.abs(to - start) * 4);
  el.classList.add('counting');
  const step = (now) => {
    if (!el.isConnected && now - t0 > 50) return;   // the window was redrawn: the new one takes over
    // A frame's timestamp can be from before t0 (it is when the frame began,
    // and timeline throttling can hold it back): never ease below the start.
    const k = Math.max(0, Math.min(1, (now - t0) / dur));
    const eased = 1 - (1 - k) ** 3;
    setText(el, fmt(Math.round(start + (to - start) * eased)));
    if (k < 1) requestGameFrame(step);
    else el.classList.remove('counting');
  };
  setText(el, fmt(start));
  requestGameFrame(step);
}

/** A copied element's canvases come out blank (cloneNode copies no pixels):
 *  paint each copy from its original, so a closing window's map or hero
 *  stages fade out as they were rather than as empty cream. At most `max`. */
export function copyCanvases(from, to, max = 24) {
  if (!from?.querySelectorAll || !to?.querySelectorAll) return 0;
  const a = from.querySelectorAll('canvas'), b = to.querySelectorAll('canvas');
  let n = 0;
  for (let i = 0; i < a.length && i < b.length && n < max; i++) {
    const src = a[i], dst = b[i];
    if (!src.width || !src.height) continue;
    try {
      dst.width = src.width; dst.height = src.height;
      dst.getContext('2d')?.drawImage(src, 0, 0);
      n++;
    } catch { /* a canvas that can't be read: the copy stays blank */ }
  }
  return n;
}

/** A window closing fades and sinks away. The real window hides at once (so
 *  nothing about opening the next one changes); a still copy of the dimmed
 *  backdrop and window plays the exit and removes itself. The copy sits just
 *  after the real one, so lookups by id still find the real window first. */
export function playCloseGhost(overlay) {
  if (!overlay || motionReduced() || !overlay.isConnected || typeof overlay.cloneNode !== 'function') return;
  if (overlay.classList.contains('hidden')) return;
  const body = overlay.querySelector?.('#modal-body') || null;
  const show = (g) => {
    g.removeAttribute('id');
    g.className = 'modal-ghost';
    g.setAttribute('aria-hidden', 'true');
    g.inert = true;
    overlay.after(g);
    return g;
  };
  // Everything the copy needs from the page is read first, while it is still
  // laid out as shown. Any read once the copy is in (or the window hidden)
  // made the browser restyle and lay out the page there and then: checking
  // the copy that way cost about 30 ms a close on a phone, more in a fight.
  const scroll = body?.scrollTop || 0;
  const cut = ghostCopy(overlay, body);
  // The rows themselves, for a whole copy should the trimmed one not match
  // (closing empties the window, but these stay as they were).
  const rows = cut.trimmed ? [...body.childNodes] : null;
  const ghost = show(cut.copy);
  const copyBody = ghost.querySelector?.('#modal-body');
  let watch = null;
  if (copyBody && (cut.trimmed || scroll)) {
    // The trimmed copy must look just like the whole one, and cloneNode keeps
    // no scroll. Both are settled once the browser has laid the copy out for
    // its first frame, before it is painted (a ResizeObserver reports then),
    // so neither check nor scroll costs a layout of its own.
    const settle = () => {
      if (!ghost.isConnected) return;
      if (cut.trimmed && !ghostMatches(copyBody, cut)) wholeRows(copyBody, rows);
      if (scroll) copyBody.scrollTop = scroll;
    };
    if (typeof ResizeObserver === 'function') {
      watch = new ResizeObserver(() => { watch.disconnect(); settle(); });
      watch.observe(copyBody);
    } else settle();
  }
  const done = () => { watch?.disconnect(); ghost.remove(); };
  ghost.addEventListener('animationend', (e) => { if (e.target === ghost) done(); });
  setGameTimeout(done, 400);   // in case the animation never runs
}

/** The closing copy's scroller with every row: copies of the window's own rows
 *  (no longer on the page), their pictures too. */
function wholeRows(copyBody, rows) {
  if (!rows) return;
  let n = 0;
  copyBody.replaceChildren(...rows.map((r) => {
    const c = r.cloneNode(true);
    if (r.nodeType === 1 && n < GHOST_CANVASES) n += copyCanvases(wrap(r), wrap(c), GHOST_CANVASES - n);
    return c;
  }));
}

// Long list rows below the scroller are never seen as it fades. Copying, styling, laying
// out and painting all of them (a full bank, a skill guide's every spot) made
// closing a big window cost more than opening it on a phone, so the copy
// leaves out the rows at the end of a list that would start below the
// window's bottom edge, going down into a list that runs past it. The boxes
// it goes into keep their height, so borders and backgrounds are unchanged.
const GHOST_DEPTH = 8;
const GHOST_CANVASES = 24;

/** The closing copy of `el` ({ copy, trimmed, checks }): deep, except that
 *  inside the scroller `body` the rows at the end that would sit out of sight
 *  are left out (none when `body` is null). Canvases keep their pictures
 *  (copyCanvases), the first GHOST_CANVASES of them. */
export function ghostCopy(el, body) {
  if (!body || typeof body.getBoundingClientRect !== 'function' || !el.contains?.(body)) {
    const all = el.cloneNode(true);
    copyCanvases(el, all);
    return { copy: all, trimmed: false, checks: [] };
  }
  // The children already report their scrolled positions.
  const box = body.getBoundingClientRect();
  const scroll = body.scrollTop || 0;
  const st = { body, box, bottom: box.bottom + 1, scroll, scrolled: !!scroll, scrollHeight: body.scrollHeight, pairs: [], checks: [], trimmed: false };
  const copy = copyTowards(el, body, st);
  let n = 0;
  for (const [a, b] of st.pairs) if (n < GHOST_CANVASES) n += copyCanvases(a, b, GHOST_CANVASES - n);
  return { copy, trimmed: st.trimmed, checks: st.checks, scrollHeight: st.scrollHeight };
}

function copyTowards(el, body, st) {
  if (el === body) return copyAbove(el, st, GHOST_DEPTH);
  if (!el.contains(body)) { const c = el.cloneNode(true); st.pairs.push([wrap(el), wrap(c)]); return c; }
  const copy = el.cloneNode(false);
  for (const c of el.childNodes) copy.appendChild(c.nodeType === 1 ? copyTowards(c, body, st) : c.cloneNode(true));
  return copy;
}

/** `el` without its trailing children that start below the bottom edge, going
 *  down into the one that runs past it. */
function copyAbove(el, st, depth) {
  const kids = [...el.children];
  const rects = kids.map((c) => c.getBoundingClientRect());
  const below = rects.map((r, i) => {
    // (Scrolled, a sticky row shows where it is stuck, not where the copy has it: kept.)
    return r.top >= st.bottom && (r.width || r.height) && !(st.scrolled && getComputedStyle(kids[i]).position === 'sticky') ? 1 : r.bottom > st.bottom ? 2 : 0;
  });
  let last = below.length - 1;   // the last child kept: only the ones after it go
  while (last >= 0 && below[last] === 1) last--;
  const copy = el.cloneNode(false);
  let pad = 0;
  if (last < kids.length - 1) {
    st.trimmed = true;
    // As tall as before, its rows packed at the top as they were (a grid or a
    // wrapping row would otherwise share the room the left-out rows had).
    const cs = getComputedStyle(el);
    copy.style.setProperty('height', cs.height, 'important');
    if (cs.alignContent === 'normal' || cs.alignContent === 'stretch') copy.style.setProperty('align-content', 'start', 'important');
    // Where the last row kept sits in the scroller, for ghostMatches to
    // compare once the copy is laid out (the window will be gone by then).
    const r = rects[last];
    if (r) st.checks.push([kids[last], copy, last, { top: r.top - st.box.top + st.scroll, left: r.left - st.box.left, width: r.width, height: r.height }]);
    // The scroller's own rows cut short: a blank block at its end makes up
    // the height that was left out, so it scrolls (and its scrollbar looks)
    // the same. Worked out from the rows kept, as they lie now.
    if (el === st.body && Number.isFinite(st.scrollHeight)) {
      const px = (v) => parseFloat(v) || 0;
      const end = r ? r.bottom - st.box.top - (el.clientTop || 0) + st.scroll + px(getComputedStyle(kids[last]).marginBottom)
        + (/flex|grid/.test(cs.display) ? px(cs.rowGap) : 0) : px(cs.paddingTop);
      pad = Math.max(0, st.scrollHeight - end - px(cs.paddingBottom));
    }
  }
  let i = -1;
  for (const c of el.childNodes) {
    if (c.nodeType !== 1) { copy.appendChild(c.cloneNode(true)); continue; }
    i++;
    if (i > last) {
      // One hidden stand-in for what was left out, so the rows kept match the
      // same rules as before (a :last-child or a "+" rule sees one after them).
      if (i === last + 1) { const s = c.cloneNode(false); s.style.setProperty('display', 'none', 'important'); copy.appendChild(s); }
      continue;
    }
    const deeper = below[i] === 2 && depth > 0 && !!c.firstElementChild && c.tagName !== 'CANVAS';
    const k = deeper ? copyAbove(c, st, depth - 1) : c.cloneNode(true);
    if (!deeper) st.pairs.push([wrap(c), wrap(k)]);
    copy.appendChild(k);
  }
  if (pad >= 1) {
    const block = el.ownerDocument.createElement('div');
    block.style.height = `${pad}px`;
    copy.appendChild(block);
  }
  return copy;
}

/** A canvas itself, or an element's canvases, as copyCanvases takes them. */
function wrap(el) {
  return el.tagName === 'CANVAS' ? { querySelectorAll: () => [el] } : el;
}

/** Does the trimmed copy sit as the whole one would? The last row kept in
 *  each trimmed box is where the window had it (allowing for its scroll),
 *  and the copy scrolls as far (the blank block copyAbove put at the end of
 *  its scroller makes up for what was left out, so the scrollbar looks the
 *  same too). Run once the browser has laid the copy out: the window's side
 *  was noted (ghostCopy) before anything changed, so nothing here asks the
 *  browser for a fresh layout. */
function ghostMatches(gb, cut) {
  const b0 = gb.getBoundingClientRect();
  for (const [, box, idx, was] of cut.checks) {
    const twin = box.children[idx];
    if (!twin || !was) return false;
    const b = twin.getBoundingClientRect();
    if (Math.abs(was.top - (b.top - b0.top)) > 0.5 || Math.abs(was.left - (b.left - b0.left)) > 0.5
      || Math.abs(was.width - b.width) > 0.5 || Math.abs(was.height - b.height) > 0.5) return false;
  }
  return !Number.isFinite(cut.scrollHeight) || Math.abs(cut.scrollHeight - gb.scrollHeight) <= 1;
}

/** A painted or SVG icon set inline in a line of text (icons.js returns block
 *  images, so they sit in a small inline box that lines up with the words). */
export const inlineIcon = (html) => `<span class="ui-ic" aria-hidden="true">${html}</span>`;
