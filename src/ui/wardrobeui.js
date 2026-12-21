import { setGameTimeout } from '../core/loop-controller.js';
import { CLASS_BY_ID } from '../data/classes.js';
import { getItem } from '../data/items.js';
import { equippedWeaponAppearance } from '../game/appearance.js';
import { outfitOptions } from '../game/personal.js';
import { drawPlayer } from '../render/sprites.js';

// A static frame shared by the wardrobe and the small phone gear preview.
// Repaint on a loadout change, with a bounded retry while the art loads.
export function drawWardrobe(canvas, game, scale = 3) {
  const weapons = { ...equippedWeaponAppearance(game.equipment, game.jobClass), ...outfitOptions(game) };
  const weaponType = game.combatMode();
  const jobClass = game.jobClass;
  const signature = JSON.stringify([jobClass, weaponType, weapons, scale]);
  if (canvas.dataset.appearance === signature) return;
  canvas.dataset.appearance = signature;
  canvas.width = canvas.height = scale * 80;
  canvas.setAttribute('role', 'img');
  const role = CLASS_BY_ID[jobClass]?.name || 'Character';
  const items = [weapons.weaponId, weapons.offhandWeaponId, weapons.shieldId].filter(Boolean).map((id) => getItem(id).name);
  canvas.setAttribute('aria-label', items.length ? role + ' wielding ' + items.join(' and ') : role + ', unarmed');
  const context = canvas.getContext('2d');
  if (!context) return;
  const draw = () => {
    if (!canvas.isConnected || canvas.dataset.appearance !== signature) return;
    context.clearRect(0, 0, canvas.width, canvas.height);
    context.save();
    context.scale(scale, scale);
    drawPlayer(context, 40, 48, {
      ...weapons, jobClass, weaponType, fx: 1,
      calm: true, finish: { time: 0, still: true },
    });
    context.restore();
  };
  draw();
  for (const ms of [100, 400, 1000]) setGameTimeout(draw, ms);
}

export function openWardrobe(ui) {
  ui.openModal('Character preview', (body) => {
    const wrap = document.createElement('div');
    wrap.className = 'field-panel wardrobe';
    const canvas = document.createElement('canvas');
    wrap.append(canvas);
    body.replaceChildren(wrap);
    drawWardrobe(canvas, ui.game);
    const edit = document.createElement('button');
    edit.className = 'wm-go';
    edit.textContent = 'Change outfit and weapon finish';
    edit.onclick = () => ui.openPersonal('wardrobe');
    wrap.append(edit);
  });
  ui.modal.kind = 'wardrobe';
}
