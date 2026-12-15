import { PRAYER_BY_ID } from '../data/prayers.js';
import { qualityName } from '../game/loot.js';
import { LOADOUT_LIMIT, applyLoadout, captureLoadout, inspectLoadout } from '../game/loadouts.js';
import { boundGlyphsHTML, gearSlotLabel } from './gearcompareui.js';

const slotName = (slot) => slot === 'shield' ? 'Off-hand' : slot[0].toUpperCase() + slot.slice(1);

function button(label, run) {
  const control = document.createElement('button');
  control.type = 'button'; control.textContent = label; control.onclick = run;
  return control;
}

export function openLoadouts(ui) {
  const game = ui.game, sets = game.loadouts ??= [];
  let selected = sets[0] || null;
  ui.openModal('Gear loadouts', (body) => {
    const panel = document.createElement('section'); panel.className = 'saved-setup loadouts';
    const title = document.createElement('label'); title.textContent = 'Loadout name ';
    const name = document.createElement('input'); name.type = 'text'; name.maxLength = 40; name.placeholder = 'Bossing, skilling…';
    title.append(name);
    const controls = document.createElement('div'); controls.className = 'saved-setup-actions';
    const list = document.createElement('div'); list.className = 'saved-setup-list';
    const detail = document.createElement('div');
    const status = document.createElement('p'); status.setAttribute('role', 'status'); status.hidden = true;
    const tell = (message) => { status.textContent = message; status.hidden = !message; };
    const save = button('Save worn gear and blessings', () => {
      const set = captureLoadout(game, name.value);
      if (!set) { tell('Enter a name for your loadout.'); return; }
      if (sets.some((other) => other.name.toLowerCase() === set.name.toLowerCase())) { tell('That loadout name is already in use.'); return; }
      sets.push(set); selected = set; game.saveSoon = true; name.value = '';
      draw(); tell(`${set.name} saved.`);
    });
    controls.append(title, save);
    panel.append(controls, list, detail, status);
    body.replaceChildren(panel);

    function draw() {
      const focused = body.ownerDocument.activeElement;
      list.replaceChildren(); detail.replaceChildren();
      save.disabled = sets.length >= LOADOUT_LIMIT;
      for (const set of sets) {
        const pick = button(set.name, () => { selected = set; draw(); });
        pick.setAttribute('aria-pressed', String(set === selected));
        list.append(pick);
        if (set === selected && !focused?.isConnected) pick.focus({ preventScroll: true });
      }
      if (!selected) return;
      const plan = inspectLoadout(game, selected);
      const heading = document.createElement('h3'); heading.textContent = selected.name;
      const worn = document.createElement('ul'); worn.className = 'loadout-pieces';
      for (const { slot, piece, state } of plan.entries) {
        const row = document.createElement('li');
        const label = document.createElement('span'); label.textContent = `${gearSlotLabel(slot, game.jobClass, slotName(slot), piece.id)} · ${qualityName(piece.id, piece.q)}`;
        const badge = document.createElement('b'); badge.textContent = state;
        badge.classList.toggle('setup-warning', state !== 'Worn' && state !== 'Ready');
        row.append(label, badge);
        // Saved loadouts use each item's current bindings without a transfer.
        const bindings = game.enchanting?.on(piece.id);
        if (bindings?.length) {
          // A twin pair contributes its shared sockets only once.
          const shared = slot === 'shield' && selected.gear.weapon?.id === piece.id;
          row.insertAdjacentHTML('beforeend', shared
            ? '<span class="gc-bindings">Shares the main hand’s glyphs.</span>'
            : boundGlyphsHTML(bindings));
        }
        worn.append(row);
      }
      const blessings = document.createElement('p');
      blessings.textContent = `Blessings · ${selected.blessings.map((id) => PRAYER_BY_ID[id].name).join(', ') || 'None'}`;
      blessings.classList.toggle('setup-warning', !plan.blessingsFit);
      if (!plan.blessingsFit) blessings.append(' · Does not fit your current Prayer level');
      const actions = document.createElement('div'); actions.className = 'saved-setup-actions';
      const apply = button('Apply loadout', () => {
        const changed = applyLoadout(game, selected);
        tell(changed ? `${selected.name} equipped.` : 'Your gear or blessings have changed. Check the list and try again.');
        draw();
      });
      apply.disabled = !plan.ready || !game.player.alive;
      actions.append(apply, button('Update from worn', () => {
        const updated = captureLoadout(game, selected.name);
        sets[sets.indexOf(selected)] = selected = updated;
        game.saveSoon = true; draw(); tell(`${updated.name} updated.`);
      }), button('Delete loadout', () => {
        const old = selected.name;
        sets.splice(sets.indexOf(selected), 1); selected = sets[0] || null;
        game.saveSoon = true; draw(); tell(`${old} deleted.`);
        if (!selected) name.focus({ preventScroll: true });
      }));
      detail.append(heading, worn, blessings, actions);
    }
    draw();
  });
}
