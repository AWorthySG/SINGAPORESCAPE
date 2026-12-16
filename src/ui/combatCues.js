import { setGameTimeout } from '../core/loop-controller.js';
import { classAttackArt } from '../data/classAttackArt.js';
import { getItem } from '../data/items.js';
import { shortcutLabel } from '../data/keyboard.js';
import { roundLook } from '../data/roundLooks.js';
import { isGunId, loadedRound } from '../game/rounds.js';
import { abilityIconHTML } from '../render/icons.js';
import { drawRoundIcon, drawRoundProfile } from '../render/roundFx.js';
import { motionOK } from '../render/juice.js';

// Pair a magnified side view with the matching hit mark. The labels stay
// readable even when the shot itself only lasts a few frames.
export function paintRoundHint(game, line) {
  if (!line) return;
  const eq = game.equipment;
  if (!isGunId(eq?.get?.('weapon'))) { line.hidden = true; return; }
  line.hidden = false;
  const gun = getItem(eq.get('weapon')).equip.weaponType, round = loadedRound(eq, gun);
  if (line._round === round && line._gun === gun) return;
  line._round = round; line._gun = gun;
  const icon = document.createElement('canvas');
  icon.width = icon.height = 52;
  icon.setAttribute('aria-hidden', 'true');
  const ctx = icon.getContext('2d');
  if (ctx) {
    ctx.save();
    ctx.translate(24, 24);
    ctx.rotate(-Math.PI / 4);
    const zoom = gun === 'pistol' ? 5.6 : gun === 'rifle' ? 3 : 3.8;
    ctx.scale(zoom, zoom);
    drawRoundProfile(ctx, round, gun);
    ctx.restore();
    drawRoundIcon(ctx, round, 39, 39, 24);
  }
  const name = round ? getItem(round).name : gun === 'pistol' ? 'Plain pistol shot' : 'Plain rifle shot';
  const mark = roundLook(round).motif;
  line.replaceChildren(icon, name);
  if (!line.closest('#boss-bar')) line.append(' · ' + mark);
  line.title = name + ' · ' + mark;
}

// A single paid cast can produce several effects and many hits. The icon
// here belongs to the actual skill used, even for support casts with riders.
export function showSkillCast(ui, ab) {
  const rail = ui._casts ||= document.getElementById('combat-casts');
  const g = ui.game;
  if (!rail || g.skipPresentation || g.backgroundProgress) return;
  const ultimate = ab.tier === 'ultimate';
  const tint = classAttackArt(g.jobClass, ab, 'cast', g.weaponType());
  const item = document.createElement('div');
  item.className = 'cast-flare';
  item.style.setProperty('--cast', ultimate ? '#ffc457' : tint.color);
  item.style.setProperty('--glint', ultimate ? '#fff3af' : tint.bright);
  item.innerHTML = abilityIconHTML(ab.id, ultimate ? 36 : 30);
  const label = document.createElement('b');
  label.textContent = ab.name;
  item.appendChild(label);
  const binding = shortcutLabel(g.shortcutBindings, ab.key);
  if (binding) {
    const key = document.createElement('kbd');
    key.textContent = binding;
    item.appendChild(key);
  }
  if (ultimate) item.classList.add('cast-ultimate');
  const live = motionOK(g);
  if (live) item.classList.add('cast-animated');
  // Keep a burst of simultaneous casts readable without covering the hero.
  if (rail.childElementCount >= 3) (rail.querySelector('.cast-flare:not(.cast-ultimate)') || rail.firstElementChild).remove();
  rail.appendChild(item);
  const btn = ui._abilityBtns?.[ab.id];
  if (live) btn?.animate?.([{ filter: 'brightness(1.8)', transform: 'scale(1.12)' }, { filter: 'brightness(1)', transform: 'scale(1)' }], 310);
  setGameTimeout(() => item.remove(), ultimate ? 1530 : 1130);
}
