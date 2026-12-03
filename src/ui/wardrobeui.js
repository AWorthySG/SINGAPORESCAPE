import { LOOK_SLOTS, dyeChoices, readAppearance, visibleAppearance, wardrobeItems } from '../game/appearance.js';
import { getItem, ITEMS } from '../data/items.js';
import { drawPlayer } from '../render/sprites.js';

export function openWardrobe(ui) {
  const game = ui.game;
  const known = wardrobeItems(game);
  ui.openModal('Wardrobe', (body) => {
    const wrap = document.createElement('div');
    wrap.className = 'field-panel wardrobe';
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 240;
    canvas.setAttribute('role', 'img');
    canvas.setAttribute('aria-label', 'Character appearance preview');
    const context = canvas.getContext('2d');
    const draw = () => {
      if (!canvas.isConnected || !context) return;
      context.clearRect(0, 0, 240, 240);
      context.save();
      context.scale(3, 3);
      const weaponId = game.equipment.get('weapon');
      const offhand = game.equipment.get('shield');
      const offhandWeapon = !!ITEMS[offhand]?.equip?.weaponType;
      drawPlayer(context, 40, 48, {
        jobClass: game.jobClass, weaponType: game.combatMode(), fx: 1,
        hasWeapon: !!weaponId, dualWield: game.equipment.isDualWielding(),
        weaponId, offhandWeaponId: offhandWeapon ? offhand : null,
        hasShield: !!offhand && !offhandWeapon && !/_quiver$/.test(offhand), offhandWeapon,
        calm: true, appearance: visibleAppearance(game),
        finish: { time: 0, still: true },
      });
      context.restore();
    };
    const choose = (label, key, options) => {
      const row = document.createElement('label');
      row.className = 'field-form';
      row.textContent = label;
      const picker = document.createElement('select');
      picker.setAttribute('aria-label', label);
      for (const [value, text] of options) picker.add(new Option(text, value));
      const selected = game.appearance?.[key];
      picker.value = selected === 'equipped' ? '' : selected || '';
      picker.onchange = () => {
        game.appearance = readAppearance({ ...game.appearance, [key]: picker.value });
        game.saveSoon = true;
        draw();
      };
      row.append(picker);
      return row;
    };
    const choices = document.createElement('div');
    choices.className = 'field-list';
    for (const [slot, label] of LOOK_SLOTS) {
      const options = [...known].filter((id) => ITEMS[id]?.equip?.slot === slot && !ITEMS[id].tool)
        .map((id) => [id, getItem(id).name]).sort((a, b) => a[1].localeCompare(b[1]));
      choices.append(choose(label, slot, [['', 'Show equipped gear'], ['class', 'Class look'], ...options]));
    }
    choices.append(choose('Batik dye', 'dye', [['', 'Original colours'],
      ...dyeChoices(known).map((pattern) => [pattern.id, pattern.name])]));
    const note = document.createElement('p');
    note.textContent = 'The preview follows your equipped gear. Choose a hat, cape or batik dye to customise it.';
    wrap.append(canvas, choices, note);
    body.replaceChildren(wrap);
    draw();
    // Icons and body art can be loading the first time the preview opens.
    if (context) for (const ms of [100, 400, 1000]) setTimeout(draw, ms);
  });
  ui.modal.kind = 'wardrobe';
}
