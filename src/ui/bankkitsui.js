import { ITEMS } from '../data/items.js';
import { BANK_KIT_LIMIT, KIT_ITEM_LIMIT, readBankKit, restockKit } from '../game/bankkits.js';

function button(label, run) {
  const control = document.createElement('button');
  control.type = 'button'; control.textContent = label; control.onclick = run;
  return control;
}

export function bankKitPanel(game) {
  const kits = game.bankKits ??= [];
  const panel = document.createElement('details'); panel.className = 'saved-setup bank-kits';
  const heading = document.createElement('summary'); heading.textContent = 'Bank kits';
  const list = document.createElement('div'); list.className = 'saved-setup-list';
  const editor = document.createElement('div');
  const status = document.createElement('p'); status.setAttribute('role', 'status'); status.hidden = true;
  const tell = (message) => { status.textContent = message; status.hidden = !message; };
  panel.append(heading, list, editor, status);

  function draw() {
    list.replaceChildren();
    editor.replaceChildren();
    for (const [index, kit] of kits.entries()) {
      const row = document.createElement('div'); row.className = 'saved-setup-row';
      const name = document.createElement('strong'); name.textContent = kit.name;
      const restock = button('Restock', () => {
        const { moved, missing } = restockKit(game, kit);
        const needed = missing.map(({ id, qty }) => `${qty.toLocaleString()} × ${ITEMS[id].name}`).join(', ');
        tell(needed ? `Still needed: ${needed}.` : moved ? `${kit.name} restocked.` : `${kit.name} is already stocked.`);
      });
      restock.setAttribute('aria-label', `Restock ${kit.name}`);
      row.append(name, restock, button('Edit', () => edit(index)));
      list.append(row);
    }
    const add = button('New kit', () => edit(-1)); add.disabled = kits.length >= BANK_KIT_LIMIT;
    list.append(add);
    return add;
  }

  function edit(index) {
    const existing = kits[index];
    const name = document.createElement('input'); name.type = 'text'; name.maxLength = 40; name.placeholder = 'Kit name';
    name.setAttribute('aria-label', 'Kit name'); name.value = existing?.name || '';
    const choices = [...new Set([...game.bank.items, ...game.inventory.slots.filter(Boolean), ...(existing?.items || [])].map(({ id }) => id))]
      .sort((a, b) => ITEMS[a].name.localeCompare(ITEMS[b].name));
    const rows = document.createElement('div'); rows.className = 'kit-items';
    function addRow(entry = {}) {
      if (rows.children.length >= KIT_ITEM_LIMIT) return;
      const row = document.createElement('div'); row.className = 'kit-item';
      const item = document.createElement('select'); item.setAttribute('aria-label', 'Item to restock');
      item.append(new Option('Choose a bank or bag item', ''));
      for (const id of choices) item.append(new Option(ITEMS[id].name, id));
      item.value = entry.id || '';
      const qty = document.createElement('input'); qty.type = 'number'; qty.min = '1'; qty.step = '1';
      qty.inputMode = 'numeric'; qty.setAttribute('aria-label', 'Target amount in bag'); qty.value = entry.qty || 1;
      const remove = button('×', () => { row.remove(); add.disabled = false; add.focus(); });
      remove.setAttribute('aria-label', 'Remove item from kit');
      row.append(item, qty, remove); rows.append(row);
      add.disabled = rows.children.length >= KIT_ITEM_LIMIT;
      return item;
    }
    const add = button('Add item', () => addRow()?.focus());
    const actions = document.createElement('div'); actions.className = 'saved-setup-actions';
    const cancel = () => draw().focus();
    actions.append(add, button('Save kit', () => {
      const items = [...rows.children].map((row) => ({ id: row.querySelector('select').value, qty: row.querySelector('input').valueAsNumber }));
      const kit = readBankKit({ name: name.value, items });
      if (!kit || kit.items.length !== items.length) { tell('Name the kit and choose a different item and positive amount on each row.'); return; }
      if (kits.some((other, i) => i !== index && other.name.toLowerCase() === kit.name.toLowerCase())) { tell('That kit name is already in use.'); return; }
      if (existing) kits[index] = kit; else kits.push(kit);
      game.saveSoon = true; tell(`${kit.name} saved.`); cancel();
    }), button('Cancel', cancel));
    if (existing) actions.append(button('Delete kit', () => {
      kits.splice(index, 1); game.saveSoon = true; tell(`${existing.name} deleted.`); cancel();
    }));
    editor.replaceChildren(name, rows, actions);
    for (const entry of existing?.items || [{}]) addRow(entry);
    tell(''); name.focus();
  }
  draw();
  return panel;
}
