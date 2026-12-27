import { cancelGameFrame, requestGameFrame } from '../core/loop-controller.js';

const REACH = 10; // same as Next target
const DRAG = 13;

function screenPoint(camera, actor) {
  if (camera.view3d) return camera.view3d.actorPoint(actor);
  const c = actor.renderCenter();
  return camera.worldToScreen(c.x, c.y);
}

// Range and protection use world coordinates, direction uses what the player
// sees. The tilted camera shortens the apparent distance towards the horizon.
export function thumbTarget(game, dx, dy) {
  const { player: p, camera } = game;
  const length = Math.hypot(dx, dy);
  if (!p.alive || !(length >= DRAG)) return null;
  const origin = screenPoint(camera, p);
  const current = p.action?.type === 'attack' && p.action.npc;
  let best = null, score = Infinity;
  for (const npc of game._actionNpcs(p.fx, p.fy, REACH)) {
    if (!npc.alive || !npc.attackable || npc.ally || npc.temporaryAlly || npc.hp <= 0) continue;
    if (npc.def.fixed && npc.target !== p && npc !== current) continue;
    const distance = Math.hypot(npc.x - p.fx, npc.y - p.fy);
    if (distance > REACH) continue;
    const point = screenPoint(camera, npc);
    if (point.x < 0 || point.y < 0 || point.x > camera.screenW || point.y > camera.screenH) continue;
    const x = point.x - origin.x, y = point.y - origin.y;
    const cos = (x * dx + y * dy) / (length * Math.hypot(x, y));
    if (!(cos >= Math.SQRT1_2)) continue;
    // Prefer the nearer of two enemies in line. A precise drag can still
    // reach the caster behind a nearer enemy off to one side.
    const rank = distance + 2 * REACH * (1 - cos);
    if (rank < score) { best = { npc, point }; score = rank; }
  }
  return { origin, best, angle: Math.atan2(dy, dx) };
}

export function bindThumbTarget(game, doc) {
  const button = doc.getElementById('target-btn');
  if (!button) return;
  const root = doc.getElementById('game-root');
  const playable = () => !doc.hidden && !root?.inert && !game.pvpScene && !game.photoMode
    && !game.ui?.modal && game.player?.alive !== false;
  let press, frame, arrow, ring;
  const owns = e => press && (e.pointerId == null || e.pointerId === press.id);
  const clear = () => {
    if (frame != null) cancelGameFrame(frame);
    frame = press = null;
    if (arrow) arrow.hidden = ring.hidden = true;
    button.classList.remove('targeting');
  };

  // Only poll during a drag. A player can steer with their other thumb
  // while this one stays still, and enemies can move through the sights.
  function paint() {
    frame = null;
    if (!playable()) { clear(); return; }
    const aim = thumbTarget(game, press.dx, press.dy);
    if (!aim) {
      if (arrow) arrow.hidden = ring.hidden = true;
      button.classList.remove('targeting');
      return;
    }
    if (!arrow) {
      arrow = doc.createElement('span');
      ring = doc.createElement('span');
      arrow.className = 'thumb-bearing';
      ring.className = 'thumb-reticle';
      arrow.setAttribute('aria-hidden', 'true');
      ring.setAttribute('aria-hidden', 'true');
      root.append(arrow, ring);
    }
    const { origin, best, angle } = aim;
    button.classList.add('targeting');
    arrow.hidden = false;
    arrow.style.transform = 'translate(' + origin.x + 'px,' + origin.y + 'px) rotate(' + angle + 'rad)';
    ring.hidden = !best;
    if (best) {
      const { point, npc } = best;
      ring.style.transform = 'translate(' + point.x + 'px,' + point.y + 'px) translate(-50%,-50%)';
      if (npc !== press.preview) ring.dataset.name = npc.name;
    }
    press.preview = best?.npc ?? null;
    frame = requestGameFrame(paint);
  }

  function track(e) {
    if (!Number.isFinite(e.clientX) || !Number.isFinite(e.clientY)) return;
    press.dx = e.clientX - press.x;
    press.dy = e.clientY - press.y;
    if (Math.hypot(press.dx, press.dy) >= DRAG) press.dragged = true;
  }

  button.setAttribute('aria-description', 'Tap to cycle enemies. Drag in their direction to select. Slide back to cancel.');
  button.addEventListener('pointerdown', e => {
    if (press || e.button > 0 || !playable()) return;
    e.preventDefault();
    press = { id: e.pointerId, x: e.clientX, y: e.clientY, dx: 0, dy: 0 };
    try { button.setPointerCapture(e.pointerId); } catch { /* implicit touch capture */ }
  });
  button.addEventListener('pointermove', e => {
    if (!owns(e)) return;
    track(e);
    if (press.dragged && frame == null) paint();
  });
  button.addEventListener('pointerup', e => {
    if (!owns(e)) return;
    track(e);
    const { dragged, dx, dy, preview } = press;
    clear();
    if (!playable()) return;
    if (!dragged) { game.nextTarget(); return; }
    // Recheck reach, allegiance and the exact previewed actor. Never transfer
    // a released drag to a replacement that slipped under the reticle.
    const foe = thumbTarget(game, dx, dy)?.best?.npc;
    if (!foe || (preview !== undefined && preview !== foe)) return;
    if (!game.selectTouchTarget({ kind: 'npc', ref: foe })) return;
    if (game.player.action?.type === 'attack' && game.attackNearest() && game.autoBattle) {
      game._autoFight = null;
      game._autoLast = foe;
    }
  });
  for (const type of ['pointercancel', 'lostpointercapture']) {
    button.addEventListener(type, e => { if (owns(e)) clear(); });
  }
  button.addEventListener('click', e => { if (e.detail === 0 && !press && playable()) game.nextTarget(); });
  doc.defaultView?.addEventListener('blur', clear);
  doc.addEventListener('visibilitychange', () => { if (doc.hidden) clear(); });
}
