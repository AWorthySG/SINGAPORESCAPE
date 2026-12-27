// A single press selects. A deliberate second press on the very same
// actor or resource can use its normal action, with normal range rules.
import { TILE } from '../config.js';
import { gameNow, setGameTimeout, clearGameTimer, requestGameFrame, cancelGameFrame } from '../core/loop-controller.js';
import { hudNumber } from '../core/utils.js';
import { SKILL_BY_ID } from '../data/skills.js';
import { ITEMS } from '../data/items.js';
import { tileLift } from '../game/relief.js';
import { dropArc } from '../render/combatfx.js';
import { itemIconSVG, skillIconSVG } from '../render/icons.js';
import { actorPortrait } from '../render/sprites.js';
import { cutoutPortrait } from '../render/worldcutout.js';

const node = (tag, cls, text) => {
  const el = document.createElement(tag);
  el.className = cls;
  if (text) el.textContent = text;
  return el;
};

function choicesAt(game, x, y, tx, ty) {
  const { world, camera } = game;
  if (!world.inBounds(tx, ty)&&!camera.view3d) return [];
  const near = game.nearbyNpcs();
  const hits = [];
  game._projectedWorldTarget(x, y, tx, ty, near, hits);
  // The occupied tile can be underneath a tree canopy, a moving creature,
  // or the empty centre of a fishing spot. Always include its own action.
  const offer = (kind, ref) => {
    const existing = hits.find(h => h.ref === ref);
    if (existing) existing.score = Math.min(existing.score, .64);
    else hits.push({ kind, ref, score: .68 });
  };
  for (const n of near) {
    if (n.alive && !n.ally && !n.temporaryAlly && n.x === tx && n.y === ty) offer('npc', n);
  }
  const o = world.inBounds(tx, ty) && world.objectAt(tx, ty);
  if ((o?.def.verb || o?.siege?.active) && !o.depleted) offer('obj', o);

  // The attackable facade and its occupied tiles are one target. Prefer
  // the best hit on either shape so the picker never asks twice.
  if (game.townRaid?.pillage) for (const facade of [...hits]) {
    const building = facade.ref.siege?.target;
    if (!building?.alive || !building.hp) continue;
    const actor = hits.find(h => h.ref === building);
    if (actor) {
      actor.score = Math.min(actor.score, facade.score);
      hits.splice(hits.indexOf(facade), 1);
    } else {
      facade.kind = 'npc';
      facade.ref = building;
    }
  }

  // A pile fans out when it drops. Show one Collect option for the group.
  let drop;
  const now = gameNow();
  for (const item of world.groundItems) {
    const span = camera.view3d ? 6 : 2;
    if (Math.abs(item.x - tx) > span || Math.abs(item.y - ty) > span + 1 || item.born > now) continue;
    const arc = dropArc(item.born == null ? 1000 : now - item.born);
    const p = camera.view3d ? camera.view3d.project(item.x+.5+(item.ox||0)*arc.k/TILE,
      item.y+.62+(item.oy||0)*arc.k/TILE,arc.h/TILE+.23) : camera.worldToScreen((item.x + .5) * TILE + (item.ox || 0) * arc.k,
      (item.y + .62) * TILE - tileLift(world.relief, item.x, item.y) + (item.oy || 0) * arc.k - arc.h);
    if (!p) continue;
    const score = Math.hypot(p.x - x, p.y - y) / 22;
    if (score <= 1 && (!drop || score < drop.score)) drop = { kind: 'loot', ref: item, score };
  }
  if (drop) hits.push(drop);
  return hits.sort((a, b) => a.score - b.score);
}

function describe({ kind, ref }) {
  if (kind === 'loot') return [ITEMS[ref.id]?.name || 'Loot', 'Collect loose drops'];
  const d = ref.def;
  if (kind === 'obj') {
    const skill = SKILL_BY_ID[d.skill]?.name;
    return [d.name, [d.verb, skill && (skill + (d.level ? ' Lv ' + d.level : ''))].filter(Boolean).join(' · ')];
  }
  if (ref.raidResident) return [ref.name, d.occupation + (ref.protectedBy ? ' · Guarded' : '') + ' · ' + hudNumber(Math.ceil(ref.hp)) + ' HP'];
  if (ref.raidWatch) return [ref.name, (ref.reinforcement ? 'Reinforcement' : 'Patrol') + ' · ' + hudNumber(Math.ceil(ref.hp)) + ' HP'];
  if (ref.siegeBuilding) return [ref.name, 'Building · ' + hudNumber(Math.ceil(ref.hp)) + ' HP'];
  if (!ref.attackable) return [ref.name, d.role === 'shop' ? 'Trade' : d.role === 'bank' ? 'Bank' : d.role === 'mark' ? 'Pickpocket' : 'Talk'];
  const rank = d.boss || ref.worldBoss ? 'Boss · ' : ref.champion ? 'Champion · ' : '';
  return [ref.name, rank + 'Lv ' + (d.level || 1) + ' · ' + hudNumber(Math.ceil(ref.hp)) + ' HP'];
}

function portrait({ kind, ref }) {
  const art = node('span', 'tt-portrait');
  art.setAttribute('aria-hidden', 'true');
  if (kind === 'loot') art.innerHTML = itemIconSVG(ref.id, 32);
  else if (kind === 'obj') art.innerHTML = skillIconSVG(ref.def.skill || 'crafting', 32);
  else {
    const image = actorPortrait(ref);
    if (image) {
      const img = node('img', 'tt-actor');
      img.alt = '';
      if (image.tint) img.style.filter = image.tint;
      art.appendChild(img);
      cutoutPortrait(image.src, src => { img.src = src; });
    } else art.innerHTML = skillIconSVG('attack', 32);
  }
  return art;
}

function row(hit, onChoose) {
  const [title, detail] = describe(hit);
  const el = node(onChoose ? 'button' : 'div', 'tt-row');
  const label = node('span', 'tt-label');
  label.append(node('strong', '', title), node('small', '', detail));
  el.append(portrait(hit), label);
  if (onChoose) {
    el.type = 'button';
    el.onclick = onChoose;
  }
  return el;
}

export function installTouchTargeting(game, ui, input, title) {
  const root = document.getElementById('game-root');
  const sheet = node('div', 'touch-pick');
  const ring = node('span', 'touch-pick-ring');
  sheet.hidden = ring.hidden = true;
  sheet.setAttribute('aria-live', 'polite');
  ring.setAttribute('aria-hidden', 'true');
  root.append(sheet, ring);
  let gesture, hold, frame, hide, fade, lastTap;
  const playing = () => !title.active && !document.hidden && !root.inert && game.player.alive && !ui.modal && !game.photoMode;
  input.openGround = (x, y) => {
    if (!playing() || game.pvpScene || game.arenaDuel || game.aim || game.story?.scene) return false;
    const tile = game.camera.screenToTile(x, y, game.world.relief);
    return !choicesAt(game, x, y, tile.x, tile.y).length;
  };
  function discardGesture() {
    if (gesture?.mouse) {
      if (gesture.looking) gesture.view.release?.();
      window.removeEventListener('mousemove', mouseContact, true);
      window.removeEventListener('mouseup', mouseContact, true);
    }
    if (frame != null) cancelGameFrame(frame);
    if (hold != null) clearGameTimer(hold);
    gesture = hold = frame = null;
  }
  function close() {
    lastTap = null;
    discardGesture();
    if (hide != null) clearGameTimer(hide);
    if (fade != null) clearGameTimer(fade);
    hide = fade = null;
    ring.hidden = sheet.hidden = true;
    sheet.replaceChildren();
  }
  function point(x, y) {
    ring.classList.remove('tt-blocked');
    ring.style.transform = 'translate(' + (x - 22) + 'px,' + (y - 22) + 'px)';
    ring.hidden = false;
  }
  function place(x, y) {
    sheet.style.setProperty('--tt-x', x + 'px');
    sheet.style.setProperty('--tt-y', y + 'px');
    sheet.classList.toggle('tt-below', y < game.camera.screenH * .45);
  }
  function dismissAfter(ms) {
    if (hide != null) clearGameTimer(hide);
    hide = setGameTimeout(close, ms);
  }
  function choose(hit, mouse) {
    close();
    if (!playing()) return;
    if (hit.kind === 'loot') {
      if (game.world.groundItems.includes(hit.ref)) game.collectLoot(true);
      return;
    }
    if (!game.selectTouchTarget(hit, mouse)) game.msg('That target is no longer in reach.', 'system');
  }
  function panel(hits, x, y, preview) {
    if (!playing() || !hits.length) { close(); return; }
    const mouse = !!gesture?.mouse;
    sheet.replaceChildren();
    sheet.className = 'touch-pick';
    const head = node('div', 'tt-head');
    const first = hits[0];
    const leave = node('button', 'tt-dismiss', '×');
    leave.type = 'button';
    leave.setAttribute('aria-label', 'Close target choices');
    leave.onclick = close;
    head.append(node('b', '', preview ? 'Target details' : 'Choose a target'), leave);
    const list = node('div', 'tt-list');
    for (const hit of hits) list.append(row(hit, () => choose(hit, mouse)));
    sheet.append(head, list);
    const { kind, ref } = first;
    if (preview && kind !== 'loot') {
      if (ref.def.examine) sheet.append(node('p', 'tt-hint', ref.def.examine));
      const monster = kind === 'npc' && ref.attackable && !ref.siegeBuilding && !ref.raidWatch && !ref.raidResident;
      const fishing = kind === 'obj' && ref.def.type === 'fishing';
      if (monster || fishing) {
        const more = node('button', 'tt-more', monster ? 'Monster Codex' : 'Choose bait or lure');
        more.type = 'button';
        more.onclick = () => {
          close();
          if (!playing()) return;
          if (monster) ui.openBestiary(ref.npcId, ref.def.zone);
          else if (game.selectTouchTarget(first, mouse)) ui.openFishingTackle(ref);
        };
        sheet.append(more);
      }
    }
    sheet.hidden = false;
    place(x, y);
    ui.haptics?.play('press');
    dismissAfter(8500);
  }

  // One hit scan per displayed frame, even on high-frequency touchscreens.
  // Lifting the finger commits the last indicated target without activating it.
  function drag() {
    frame = null;
    if (!gesture || !playing()) { close(); return; }
    const { x, y } = gesture;
    const tile = game.camera.screenToTile(x, y, game.world.relief);
    const top = choicesAt(game, x, y, tile.x, tile.y)[0];
    if (gesture.shown !== top?.ref) {
      sheet.className = 'touch-pick tt-glance';
      sheet.replaceChildren();
      if (top) sheet.append(row(top));
      gesture.shown = top?.ref;
    }
    gesture.pick = top;
    sheet.hidden = !top;
    if (top) place(x, y);
    point(x, y);
  }

  // A mouse can leave the canvas during a drag. Keep listening only
  // until this press ends, and never act on a release over another panel.
  function mouseContact(event) {
    if (!gesture?.mouse || (event.type === 'mouseup' && event.button !== 0)) return;
    const moving = event.type === 'mousemove';
    if (moving && !(event.buttons & 1)) { close(); return; }
    if (!moving && event.target !== input.canvas && !gesture.held) { close(); return; }
    const { left, top } = gesture.bounds;
    contact(moving ? 'touchmove' : 'touchend', event.clientX - left, event.clientY - top);
  }

  ui.touchTargeting = {
    begin(x, y, tx, ty, steering, mouse = false) {
      const previous = lastTap;
      close();
      if (!playing()) return;
      const hits = choicesAt(game, x, y, tx, ty);
      if (!hits.length && !steering && ui.readWayfindingAt?.(x, y)) return;
      point(x, y);
      const first = hits[0];
      if (mouse && first && !steering) {
        game.worldSelection = null;
        game.actionPulse = null;
      }
      const ambiguous = hits.length > 1 && (hits[1].score - first.score < .28 ||
        (hits[1].score <= .76 && hits[1].kind !== first.kind));
      gesture = { x, y, tx, ty, startX: x, startY: y, steering, hits, ambiguous, mouse };
      const controls = mouse ? game.computerControls : game.touchControls;
      // A drag that started on a creature retains its target picker.
      if (!first && mouse && controls?.freeLook !== false) gesture.view = input.cameraGesture?.();
      if (first && !ambiguous && !steering && first.kind !== 'loot' && controls?.doubleAction !== false) {
        const now = gameNow();
        gesture.pressedAt = now;
        gesture.repeat = previous?.ref === first.ref && previous.mouse === mouse &&
          now - previous.at < (mouse ? 390 : 440) && Math.hypot(previous.x - x, previous.y - y) <= (mouse ? 24 : 40);
      }
      if (mouse) {
        gesture.bounds = input.canvas.getBoundingClientRect();
        window.addEventListener('mousemove', mouseContact, true);
        window.addEventListener('mouseup', mouseContact, true);
      }
      // An unambiguous tap still registers immediately for two-thumb play.
      if (first && !ambiguous && first.kind !== 'loot') {
        if (game.selectTouchTarget(first, mouse) && game.worldSelection.locked) {
          sheet.className = 'touch-pick tt-glance';
          sheet.replaceChildren(node('b', 'tt-lock', 'Boss locked'));
          place(x, y);
          sheet.hidden = false;
        }
      }
      if (first) hold = setGameTimeout(() => {
        if (!gesture || gesture.dragging) return;
        gesture.held = true;
        panel(hits, x, y, true);
      }, 420);
    },
  };
  function contact(type, x, y) {
    if (!gesture) return;
    if (type === 'touchcancel' || !playing()) { close(); return; }
    const state = gesture;
    if (state.view && (state.looking || Math.hypot(x - state.startX, y - state.startY) >= 6)) {
      if (type !== 'touchmove' || input.cameraGesture?.() !== state.view) { close(); return; }
      state.looking = true;
      ring.hidden = true;
      state.view.transform(x - state.x, y - state.y, 1);
      state.x = x; state.y = y;
      return;
    }
    state.x = x; state.y = y;
    if (!state.dragging && Math.hypot(x - state.startX, y - state.startY) >= 11) {
      state.dragging = true;
      if (hold != null) clearGameTimer(hold);
    }
    if (type === 'touchmove') {
      if (state.dragging && frame == null) frame = requestGameFrame(drag);
      return;
    }
    if (state.dragging) {
      if (frame != null) cancelGameFrame(frame);
      drag();
      if (state.pick && state.pick.kind !== 'loot') choose(state.pick, state.mouse);
      else if (state.pick) panel([state.pick], x, y, false);
      else close();
    } else if (state.held) {
      ring.hidden = true;
      dismissAfter(8500);
    } else if (state.ambiguous || state.hits[0]?.kind === 'loot') {
      panel(state.hits, x, y, false);
    } else {
      if (!state.hits.length && !state.steering) {
        if (state.view && !game._driving) {
          game.worldSelection = null;
          game.actionPulse = null;
        }
        if (game.walkOnTap(state.tx, state.ty, state.mouse) === false) ring.classList.add('tt-blocked');
      }
      else if (state.pressedAt != null && !game._driving && !game.pvpScene && !game.arenaDuel &&
          !game.story?.scene && !game.aim && game.selectedWorldTarget()?.ref === state.hits[0]?.ref) {
        const pick = state.hits[0];
        if (state.repeat && gameNow() - state.pressedAt < 400) {
          // Use the exact living selection. Never substitute a nearby foe
          // when the original monster dies or a resource is depleted.
          game._pulseAction(pick);
          if (pick.kind === 'npc') game.defaultNpcAction(pick.ref);
          else game.defaultObjectAction(pick.ref);
        } else {
          lastTap = { ref: pick.ref, mouse: state.mouse, x, y, at: gameNow() };
        }
      }
      if (!sheet.hidden) dismissAfter(800);
    }
    discardGesture();
    if (!ring.hidden) fade = setGameTimeout(() => { ring.hidden = true; }, ring.classList.contains('tt-blocked') ? 450 : 150);
  }
  input.handlers.contact = (type, x, y) => {
    if (!gesture?.mouse) contact(type, x, y);
  };

  document.addEventListener('pointerdown', e => {
    if (gesture?.mouse) close();
    if (!sheet.hidden && !sheet.contains(e.target) && !gesture) close();
  }, true);
  window.addEventListener('keydown', e => {
    if ((!sheet.hidden || gesture) && e.key === 'Escape') { e.preventDefault(); close(); }
  }, true);
  document.addEventListener('visibilitychange', () => { if (document.hidden) close(); });
  window.addEventListener('blur', close);
  if (window.screen?.orientation?.addEventListener) window.screen.orientation.addEventListener('change', close);
  else window.addEventListener('orientationchange', close);
  game.bus.on('travel-arrived', close);
}
