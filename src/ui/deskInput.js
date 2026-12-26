import { TILE } from '../config.js';
import { getItem } from '../data/items.js';
import { tileLift } from '../game/relief.js';
import { namePill, drawPill } from '../render/namepill.js';
import { objectLabelAlpha } from '../render/worldlabels.js';
import { keyboardBlocked } from './keyboard.js';
import { typing } from './quickbar.js';

const RESOURCES = new Set(['rock', 'tree', 'fishing', 'dive', 'dig', 'forage', 'garden', 'reclaim', 'hunt', 'stall']);
const RADIUS = 6;

// Share the renderer's existing collision reservations, prioritising health,
// oxygen, objectives and combat information. Never change saved label mode.
function peekNearby(renderer, ox, oy, objects) {
  const { game, ctx } = renderer;
  if (game.ui?.modal || !game.player.alive) return;
  const nearby = o => Math.max(Math.abs(game.player.x - o.x), Math.abs(game.player.y - o.y)) <= RADIUS;
  function label(o, text, offset, style) {
    const x = (o.x + .5) * TILE - ox + (o.ox || 0);
    const y = (o.y + .5) * TILE - oy + (o.oy || 0) - tileLift(game.world.relief, o.x, o.y);
    if (x < 0 || y < 0 || x > renderer._vw || y > renderer._vh) return;
    renderer._overheadRow(y + 12);
    const pill = namePill(ctx, text, style, renderer._pillRes);
    const hw = pill.w / 2 + 1, hh = (pill.h + 1) / 2;
    const top = renderer._openLabelY(x, y - offset, hw, hh, -1, 2);
    if (top == null) return;
    renderer._place(x, top, hw, hh);
    drawPill(ctx, pill, x, top);
  }
  for (const item of game.world.groundItems) {
    if (!nearby(item) || (item.born != null && item.born > renderer._now)) continue;
    const qty = item.qty > 1 ? ' ×' + item.qty.toLocaleString('en-GB') : '';
    label(item, getItem(item.id).name + qty, 12, 'townFocus');
  }
  for (const o of objects || []) {
    if (!RESOURCES.has(o.def.type) || o.depleted || !nearby(o) || objectLabelAlpha(game, o) > 0) continue;
    const text = o.def.label || o.def.name;
    if (text) label(o, text, o.def.type === 'tree' ? 34 : 19, 'tree');
  }
}

function bagSelection(ui, desktop, blocked) {
  const bag = ui.el.inventory;
  let anchor, lastClick;
  // A filtered match may be several screens away and have no mounted button.
  const slot = i => (ui._invMatches?.[i] ?? !ui._invCells?.[i]?.hidden) && ui.game.inventory.slotAt(i);
  function select(lo, hi, append) {
    const ids = append && ui._bagSelection || new Set();
    for (let i = lo; i <= hi; i++) {
      const s = slot(i);
      if (s) ids.add(s.id);
    }
    ui._bagSelection = ids;
    ui.renderInventory();
  }

  ui.handleDeskSlot = (event, i) => {
    if (!desktop.matches || event.pointerType === 'touch') return false;
    const s = slot(i);
    if (!s) return true;
    // A single click already uses the item's primary action immediately.
    // Ignore the second click even when the first removed the original slot.
    const previous = lastClick;
    lastClick = { x: event.clientX, y: event.clientY, at: event.timeStamp, id: s.id };
    if ((event.detail > 0 && event.detail % 2 === 0) || (event.detail && previous && previous.id !== s.id &&
        event.timeStamp - previous.at < 340 && Math.abs(event.clientX - previous.x) < 4 &&
        Math.abs(event.clientY - previous.y) < 4)) return true;

    const additive = event.ctrlKey || event.metaKey;
    if (event.shiftKey) {
      // A sort, change of filter or stack removal can invalidate the anchor.
      const start = anchor && slot(anchor.index)?.id === anchor.id ? anchor.index : i;
      select(Math.min(start, i), Math.max(start, i), additive);
      if (start === i) anchor = { index: i, id: s.id };
      return true;
    }
    anchor = { index: i, id: s.id };
    if (additive) ui._bagSelection ||= new Set();
    return false;
  };

  document.addEventListener('keydown', (e) => {
    if (e.defaultPrevented || e.isComposing || !desktop.matches || blocked() || typing(e.target) ||
        !bag || !ui._invCells?.length || ui._panelHidden(bag)) return;
    if (e.target !== document.body && e.target?.closest?.('.panel-view') !== bag.closest('.panel-view')) return;
    if ((!e.ctrlKey && !e.metaKey) || e.altKey || e.shiftKey || e.key.toLowerCase() !== 'a') return;
    e.preventDefault();
    if (e.repeat) return;
    // Replace the selection when filtering. A bulk action must never include
    // previously chosen rows that the player can no longer see.
    anchor = null;
    select(0, ui._invCells.length - 1, false);
  });
}

export function installDeskInput(ui) {
  const game = ui.game, camera = game.camera, canvas = game.input.canvas;
  const desktop = window.matchMedia('(hover: hover) and (pointer: fine)');
  const blocked = () => game.cine?.held || game.cine?.intro || game.photoMode || keyboardBlocked(ui, game);
  bagSelection(ui, desktop, blocked);
  game.peekNearby = peekNearby;

  const hint = document.createElement('button');
  hint.className = 'desk-camera-reset';
  hint.type = 'button';
  hint.hidden = true;
  canvas.parentElement.appendChild(hint);
  let drag = null, hideHint;
  function refreshHint() {
    const percent = Math.round(camera.userZoom * 100);
    hint.hidden = percent === 100 && !camera.panX && !camera.panY;
    const text = percent + '% · Reset view';
    if (hint.textContent !== text) hint.textContent = text;
    clearTimeout(hideHint);
    if (!hint.hidden) hideHint = setTimeout(() => {
      if (document.activeElement !== hint && !hint.matches(':hover')) hint.hidden = true;
    }, 2600);
  }
  function reset() {
    camera.view3d?.reset();
    camera.setUserZoom(1);
    camera.panX = camera.panY = 0;
    refreshHint();
  }
  hint.addEventListener('click', reset);
  hint.addEventListener('blur', () => { hint.hidden = true; });
  hint.addEventListener('mouseleave', () => { if (document.activeElement !== hint) hint.hidden = true; });
  game.bus.on('travel-arrived', () => {
    camera.panX = camera.panY = 0;
    refreshHint();
  });
  canvas.addEventListener('wheel', e => {
    if (e.defaultPrevented || !e.deltaY || !desktop.matches || e.ctrlKey || e.metaKey || e.altKey || blocked()) return;
    e.preventDefault();
    const units = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? window.innerHeight : 1;
    // Trackpads report many small deltas, while wheels often report 100px.
    const delta = Math.max(-150, Math.min(150, e.deltaY * units));
    if (camera.view3d) return camera.view3d.magnify(Math.exp(delta / 800));
    camera.setUserZoom(camera.userZoom * Math.exp(-delta / 1000));
    camera.panBy(0, 0, game.world);
    refreshHint();
  }, { passive: false });

  function stopDrag() {
    const pointer = drag?.pointer;
    drag = null;
    if (pointer != null && canvas.hasPointerCapture(pointer)) canvas.releasePointerCapture(pointer);
    canvas.classList.remove('desk-dragging');
  }
  canvas.addEventListener('pointerdown', e => {
    if (e.button !== 1 || !desktop.matches || blocked()) return;
    e.preventDefault();
    canvas.setPointerCapture(e.pointerId);
    drag = { pointer: e.pointerId, x: e.clientX, y: e.clientY, moved: false };
    canvas.classList.add('desk-dragging');
  });
  canvas.addEventListener('pointermove', e => {
    if (!drag || e.pointerId !== drag.pointer) return;
    if (!(e.buttons & 4) || blocked()) return stopDrag();
    if (!drag.moved && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 4) return;
    drag.moved = true;
    if (camera.view3d) {
      camera.view3d.orbit(e.clientX - drag.x, e.clientY - drag.y);
      drag.x = e.clientX; drag.y = e.clientY;
      return;
    }
    const box = canvas.getBoundingClientRect();
    const before = camera.screenToWorld(drag.x - box.left, drag.y - box.top);
    const after = camera.screenToWorld(e.clientX - box.left, e.clientY - box.top);
    camera.panBy(before.x - after.x, before.y - after.y, game.world);
    drag.x = e.clientX;
    drag.y = e.clientY;
    refreshHint();
  });
  canvas.addEventListener('pointerup', e => {
    if (!drag || drag.pointer !== e.pointerId) return;
    if (!drag.moved && !blocked()) reset();
    stopDrag();
  });
  canvas.addEventListener('auxclick', e => { if (e.button === 1 && desktop.matches) e.preventDefault(); });
  for (const event of ['lostpointercapture', 'pointercancel']) {
    canvas.addEventListener(event, e => { if (e.pointerId === drag?.pointer) stopDrag(); });
  }
  window.addEventListener('keydown', e => {
    if (e.key === 'Alt' && !e.repeat && !e.defaultPrevented && !e.ctrlKey && !e.metaKey &&
        desktop.matches && !typing(e.target) && !blocked()) {
      game.peekLabels = true;
    }
  });
  window.addEventListener('keyup', e => { if (e.key === 'Alt' || !e.altKey) game.peekLabels = false; });
  function release() { game.peekLabels = false; stopDrag(); hint.hidden = true; }
  window.addEventListener('blur', release);
  document.addEventListener('visibilitychange', release);
  desktop.addEventListener?.('change', () => { release(); reset(); });
}
