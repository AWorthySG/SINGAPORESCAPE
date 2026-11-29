import { getItem } from '../data/items.js';
import { claimTrophy, selectTrophy, spareTrophies, TROPHY_COST, trophyPool, trophyState, turnInTrophy } from '../game/bossexchange.js';

export function renderTrophyExchange(ui, parent, boss, refresh) {
  const game = ui.game, state = trophyState(game, boss);
  if (!state) return;
  const section = document.createElement('section');
  section.className = 'field-panel field-card trophy-exchange';
  section.innerHTML = '<h3>Trophy exchange</h3><p>Trade spare trophies from this boss. You keep at least one of each.</p>'
    + '<label class="field-form">Reward <select></select></label><div class="field-actions"><progress></progress><span class="trophy-progress"></span>'
    + '<button type="button" class="field-primary">Claim reward</button></div><div class="field-list trophy-spares"></div>';
  const pool = trophyPool(boss), picker = section.querySelector('select');
  for (const id of pool) picker.add(new Option(getItem(id).name, id));
  picker.value = state.target;
  picker.onchange = () => { if (selectTrophy(game, boss, picker.value)) update(); };
  const claim = section.querySelector('button');
  const bar = section.querySelector('progress');
  const progress = section.querySelector('.trophy-progress');
  const spares = section.querySelector('.trophy-spares');
  bar.max = TROPHY_COST;
  bar.setAttribute('aria-label', 'Progress toward reward');
  claim.onclick = () => {
    if (claimTrophy(game, boss)) { game.msg(`You exchange trophies for ${getItem(state.target).name}.`, 'system'); refresh(); }
  };

  function update() {
    claim.disabled = state.credit < TROPHY_COST;
    bar.value = Math.min(TROPHY_COST, state.credit);
    progress.textContent = `${state.credit} / ${TROPHY_COST} trophies credited`;
    spares.replaceChildren();
    for (const id of pool) {
      const count = spareTrophies(game, id);
      if (!count) continue;
      const row = document.createElement('div');
      row.className = 'field-actions trophy-spare';
      const name = document.createElement('span');
      name.textContent = `${getItem(id).name} · ${count} spare`;
      const donate = document.createElement('button');
      donate.type = 'button';
      donate.textContent = 'Trade one';
      donate.setAttribute('aria-label', `Trade one ${getItem(id).name}`);
      donate.onclick = () => { if (turnInTrophy(game, boss, id)) update(); };
      row.append(name, donate);
      spares.append(row);
    }
    if (!spares.children.length) spares.textContent = 'Bring spare copies in your backpack.';
  }
  update();
  parent.append(section);
}
