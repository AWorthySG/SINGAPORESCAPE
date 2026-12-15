import { getItem } from '../data/items.js';
import { getNpc } from '../data/npcs.js';
import { claimTrophy, selectTrophy, spareTrophies, TROPHY_CLEARS_PER_CREDIT, TROPHY_COST, trophyHuntProgress, trophyPool, trophyState, turnInTrophy } from '../game/bossexchange.js';

export function renderTrophyExchange(ui, parent, boss, refresh) {
  const game = ui.game, state = trophyState(game, boss);
  if (!state) return;
  const section = document.createElement('section');
  section.className = 'field-panel field-card trophy-exchange';
  const def = getNpc(boss);
  section.innerHTML = `<h3>Trophy hunt and exchange</h3><p>Earn one credit per ${TROPHY_CLEARS_PER_CREDIT} clears at this boss’s permanent lair, or trade a spare trophy for one credit. ${TROPHY_COST} credits buy your chosen trophy.</p>`
    + (def.fixed ? '' : `<p>In Boss Finder, a scaled rematch at Lv ${(def.level * 2).toLocaleString('en-GB')} or higher counts as three clears.</p>`)
    + '<label class="field-form">Hunt reward <select></select></label><div class="field-actions"><progress></progress><span class="trophy-progress" role="status"></span>'
    + '<button type="button" class="field-primary">Claim reward</button></div><small class="trophy-next"></small><div class="field-list trophy-spares"></div>';
  const pool = trophyPool(boss), picker = section.querySelector('select');
  for (const id of pool) picker.add(new Option(getItem(id).name, id));
  picker.value = state.target;
  picker.onchange = () => { if (selectTrophy(game, boss, picker.value)) update(); };
  const claim = section.querySelector('button');
  const bar = section.querySelector('progress');
  const progress = section.querySelector('.trophy-progress');
  const next = section.querySelector('.trophy-next');
  const spares = section.querySelector('.trophy-spares');
  claim.onclick = () => {
    const target = state.target;
    if (claimTrophy(game, boss)) { game.msg(`You claim ${getItem(target).name}.`, 'system'); refresh(); }
  };

  function updateProgress() {
    const hunt = trophyHuntProgress(state), name = getItem(state.target).name;
    claim.disabled = hunt.remaining > 0;
    bar.max = hunt.goal;
    bar.value = hunt.progress;
    bar.setAttribute('aria-label', `Progress toward ${name}`);
    const credits = `${state.credit} / ${TROPHY_COST} credits`;
    progress.textContent = hunt.remaining > 0 ? `${credits} · ${hunt.remaining} more lair clears for ${name}` : `${state.credit} credits · ${name} ready to claim`;
    next.hidden = !hunt.remaining;
    next.textContent = `${hunt.nextCredit} lair clear${hunt.nextCredit === 1 ? '' : 's'} to your next credit`;
  }

  function update() {
    updateProgress();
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
  if (ui.modal) ui.modal.refreshTrophy = (id) => { if (id === boss) updateProgress(); };
  if (!ui._trophyExchangeListener) ui._trophyExchangeListener = game.bus.on('trophyExchange', (id) => ui.modal?.refreshTrophy?.(id));
}
