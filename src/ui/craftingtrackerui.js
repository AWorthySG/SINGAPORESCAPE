import { getItem } from '../data/items.js';
import { SKILL_BY_ID } from '../data/skills.js';
import { makeCap } from '../game/autoprocess.js';
import { craftingChecklist, setCraftingProject } from '../game/craftingtracker.js';
import { nearestObject } from '../game/skillguide.js';
import { itemIconSVG, lazyIcon } from '../render/icons.js';
import { itemSourceButtonHTML, openItemSourceFromButton } from './skillguideui.js';

const num = (n) => n.toLocaleString('en-GB');

export function openCraftingTracker(ui, { back, backLabel, returnTask } = {}) {
  const game = ui.game;
  let view;

  function materialRow(material, root) {
    const name = getItem(material.id).name;
    const row = document.createElement('li');
    row.className = 'craft-plan-material';
    row.innerHTML = `<div class="craft-plan-item"><span class="trade-icon">${lazyIcon(itemIconSVG(material.id, 30))}</span><h4>${itemSourceButtonHTML(material.id, name)}</h4></div>
      <dl class="craft-plan-stock">
        <div><dt>Need</dt><dd></dd></div><div><dt>Backpack</dt><dd></dd></div><div><dt>Bank</dt><dd></dd></div>
      </dl><div class="craft-plan-material-foot"><span class="craft-plan-material-state"></span></div>`;
    const values = [...row.querySelectorAll('dd')];
    const state = row.querySelector('.craft-plan-material-state');
    root.append(row);

    return ({ needed, backpack, bank, toWithdraw, missing }) => {
      values[0].textContent = num(needed);
      values[1].textContent = num(backpack);
      values[2].textContent = num(bank);
      row.classList.toggle('craft-plan-short', missing > 0);
      state.textContent = [
        toWithdraw ? `Withdraw ${num(toWithdraw)}` : '',
        missing ? `Missing ${num(missing)}` : '',
      ].filter(Boolean).join(' · ') || 'Ready in backpack';
    };
  }

  function build(body, plan) {
    const { recipe, pin, materials } = plan;
    const root = document.createElement('div');
    root.className = 'craft-plan';
    root.innerHTML = `<div class="craft-plan-header">
      <div class="craft-plan-item"><span class="trade-icon">${lazyIcon(itemIconSVG(recipe.output.id, 32))}</span><div><h3>${itemSourceButtonHTML(recipe.output.id, getItem(recipe.output.id).name)}</h3><p class="craft-plan-yield"></p></div></div>
      <form class="craft-plan-amount"><label>Batches <input type="number" inputmode="numeric" min="1" max="${makeCap({})}" step="1" required enterkeyhint="done"></label>
        <button type="submit">Update</button></form></div>
      <p class="craft-plan-progress" role="status"></p><p class="craft-plan-requirements"></p>
      <ul class="craft-plan-list" aria-label="Ingredients"></ul>
      <div class="craft-plan-actions"><button type="button" class="craft-plan-bank">Find bank on map</button>
        <button type="button" class="craft-plan-unpin">Unpin recipe</button></div>`;
    root.addEventListener('click', (event) => {
      const item = event.target.closest?.('[data-item-source]');
      if (item) openItemSourceFromButton(ui, body, item, 'Crafting tracker');
    });
    const input = root.querySelector('input');
    input.value = String(pin.batches);
    root.querySelector('form').onsubmit = (event) => {
      event.preventDefault();
      const batches = input.valueAsNumber;
      if (!Number.isSafeInteger(batches) || batches < 1 || batches > makeCap({})) return;
      setCraftingProject(game, { key: pin.key, batches });
      render(body);
      ui.renderTracker();
    };

    const bank = root.querySelector('.craft-plan-bank');
    bank.onclick = () => {
      const at = nearestObject(game, ['bank_booth']);
      if (at) ui.openWorldMap({ x: at.x, y: at.y, label: 'Bank of Singapore' }, {
        back: ui.rememberModal?.(bank), returnTask: ui.modal?.returnTask,
      });
    };
    root.querySelector('.craft-plan-unpin').onclick = () => {
      setCraftingProject(game, null);
      ui.closeModal();
      ui.renderTracker();
    };

    const list = root.querySelector('.craft-plan-list');
    const rows = materials.map((item) => materialRow(item, list));
    const progress = root.querySelector('.craft-plan-progress');
    const req = root.querySelector('.craft-plan-requirements');
    const yieldLine = root.querySelector('.craft-plan-yield');
    body.replaceChildren(root);
    return { root, key: pin.key, rows, bank, progress, req, yieldLine };
  }

  function render(body) {
    const plan = craftingChecklist(game);
    if (!plan) {
      body.textContent = 'Pin a recipe at a crafting station to track its ingredients.';
      return;
    }
    if (!view || view.key !== plan.pin.key || !body.contains(view.root)) view = build(body, plan);
    const { pin, recipe, materials, covered, level, toolReady } = plan;
    const readyInPack = materials.every((m) => m.backpack >= m.needed);
    const unlocked = level >= recipe.level && toolReady;
    const summary = readyInPack ? (unlocked ? 'Ready to craft' : 'Materials ready')
      : `Ingredients covered ${covered}/${materials.length}`;
    if (view.progress.textContent !== summary) view.progress.textContent = summary;
    view.progress.classList.toggle('craft-plan-ready', readyInPack && unlocked);
    view.yieldLine.textContent = `Base output ${num(pin.batches * recipe.output.qty)}`;
    const toolName = recipe.tool && getItem(recipe.tool === 'brush' ? 'soft_brush' : recipe.tool).name;
    view.req.textContent = [
      level < recipe.level ? `${SKILL_BY_ID[recipe.skill].name} level ${num(recipe.level)} required · Yours ${num(level)}` : '',
      !toolReady ? `${toolName} required` : '',
    ].filter(Boolean).join(' · ');
    view.req.hidden = unlocked;
    materials.forEach((material, i) => view.rows[i](material));
    view.bank.hidden = !materials.some((m) => m.toWithdraw > 0) || !nearestObject(game, ['bank_booth']);
  }

  ui.openModal('Crafting tracker', render, { back, backLabel,
    returnTask: returnTask || {
      label: 'Return to crafting tracker',
      resume(done) { openCraftingTracker(ui, { back, backLabel, returnTask }); done(); },
    },
  });
  ui.modal.kind = 'crafting-tracker';
}
