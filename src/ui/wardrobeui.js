import { setGameTimeout } from '../core/loop-controller.js';
import { CLASS_BY_ID } from '../data/classes.js';
import { getItem } from '../data/items.js';
import { equippedWeaponAppearance } from '../game/appearance.js';
import { drawPlayer } from '../render/sprites.js';

export function openWardrobe(ui) {
  const game = ui.game;
  ui.openModal('Character preview', (body) => {
    const wrap = document.createElement('div');
    wrap.className = 'field-panel wardrobe';
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 240;
    canvas.setAttribute('role', 'img');
    const context = canvas.getContext('2d');
    const draw = () => {
      if (!canvas.isConnected) return;
      const weapons = equippedWeaponAppearance(game.equipment, game.jobClass);
      const role = CLASS_BY_ID[game.jobClass]?.name || 'Character';
      const items = [weapons.weaponId, weapons.offhandWeaponId, weapons.shieldId].filter(Boolean).map((id) => getItem(id).name);
      canvas.setAttribute('aria-label', items.length ? `${role} wielding ${items.join(' and ')}` : `${role}, unarmed`);
      if (!context) return;
      context.clearRect(0, 0, 240, 240);
      context.save();
      context.scale(3, 3);
      drawPlayer(context, 40, 48, {
        ...weapons,
        jobClass: game.jobClass, weaponType: game.combatMode(), fx: 1,
        calm: true, finish: { time: 0, still: true },
      });
      context.restore();
    };
    wrap.append(canvas);
    body.replaceChildren(wrap);
    draw();
    // Icons and body art can be loading the first time the preview opens.
    if (context) for (const ms of [100, 400, 1000]) setGameTimeout(draw, ms);
  });
  ui.modal.kind = 'wardrobe';
}
