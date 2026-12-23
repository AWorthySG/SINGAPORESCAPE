import { ITEMS } from '../data/items.js';
import { WEAPON_TYPE_NAMES, weaponTypeOf } from '../data/classes.js';
import { GROWTH_LABEL, INSETS, SETTINGS, growthPlan, setWeaponForm, weaponGift } from '../game/weaponGrowth.js';
import { itemIconSVG } from '../render/icons.js';
import { drawWeaponInlay } from '../render/weaponGrowth.js';

const bonus = ({ step, stat }, rank) => `+${step * rank}% ${GROWTH_LABEL[stat]}`;
const setting = (rank, path) => rank ? `${INSETS[path].name} ${SETTINGS[rank - 1].name}` : 'Unforged';

export function openWeaponGrowth(ui, back = ui.rememberModal?.()) {
  const game = ui.game;
  let family, pick, feedback = '';
  const render = body => {
    const hands = ['weapon', 'shield'].map(slot => weaponTypeOf(game.equipment.get(slot)));
    const types = [...new Set(hands.filter(type => type && WEAPON_TYPE_NAMES[type]))];
    if (!types.includes(family)) { family = types[0]; pick = null; }
    const plan = growthPlan(game, family);
    if (!plan) {
      body.textContent = `Equip a weapon and defeat ${SETTINGS[0].kills} monsters with it to unlock your first inlay. Forged bonuses stay with that weapon type when you swap gear.`;
      return;
    }
    const { id, rank, path, next } = plan;
    pick ||= path || 'sunbird';
    const gift = weaponGift(family, ITEMS[id].equip.combatType === 'magic');
    const target = rank + Number(!!next);
    const dual = hands[0] === hands[1];
    const root = document.createElement('section');
    root.className = 'wevo';
    const scroll = body.scrollTop;
    const focused = body.contains(document.activeElement) && document.activeElement?.dataset?.pick;
    root.innerHTML = `
      ${types.length > 1 ? `<div class="wevo-hands">${types.map(t =>
        `<button type="button" data-hand="${t}" aria-pressed="${t === family}">${WEAPON_TYPE_NAMES[t]}</button>`).join('')}</div>` : ''}
      <div class="wevo-hero">
        <div class="wevo-sticker">${itemIconSVG(id, 70)}</div>
        <div>
          <div class="wevo-family">${WEAPON_TYPE_NAMES[family]} · ${setting(rank, path)}</div>
          <strong data-weapon></strong>
          <div>${rank ? `${bonus(gift, rank)}<br>${bonus(INSETS[path], rank)}` : 'Fight with this weapon to unlock its first setting.'}</div>
        </div>
      </div>
      <div class="wevo-steps">${SETTINGS.map((s, i) => `
        <div class="${rank > i ? 'done' : rank === i ? 'next' : ''}">
          <canvas width="100" height="100" aria-hidden="true"></canvas>
          <b>${rank > i ? '✓ ' : ''}${s.name}</b>
          <span>${s.kills.toLocaleString()} kills</span>${s.bosses ? `<span>${s.bosses} bosses</span>` : ''}
        </div>`).join('')}</div>
      <div class="wevo-progress"><b data-kills></b><b data-bosses></b></div>
      <progress aria-label="Kills towards next setting" max="${next?.kills || SETTINGS.at(-1).kills}"></progress>
      <div class="wevo-section">Choose a gem</div>
      <div class="wevo-choices">${Object.entries(INSETS).map(([key, gem]) => `
        <button type="button" data-pick="${key}" aria-pressed="${key === pick}">
          ${itemIconSVG(gem.gem, 34)}<b>${key === pick ? '✓ ' : ''}${gem.name}</b>
          <span>${bonus(gem, target)}</span>${key === path ? '<em>Equipped</em>' : ''}
        </button>`).join('')}</div>
      ${rank && path !== pick ? `<button type="button" data-switch>Switch free · ${bonus(INSETS[pick], rank)}</button>` : ''}
      ${next ? `<div class="wevo-section">${setting(target, pick)}</div>
        <div>${bonus(gift, target)} and ${bonus(INSETS[pick], target)} per weapon</div>
        <div class="wevo-cost">${plan.materials.map(m => `<div>${itemIconSVG(m.item, 28)}
          <span>${ITEMS[m.item].name}</span><b data-have></b></div>`).join('')}</div>
        <button type="button" class="wevo-forge" data-forge>Spend materials and forge ${next.name}</button>` : ''}
      <div role="status"></div>
      <div class="wevo-help">Progress stays with your character and applies to all ${WEAPON_TYPE_NAMES[family]} you equip.
        ${dual ? 'Both weapons gain the bonus. Each defeat counts once.' : ''}
        Switch gems freely once forged. Each new setting replaces the previous bonuses.</div>`;
    root.querySelector('[data-weapon]').textContent = ITEMS[id].name;
    root.querySelectorAll('canvas').forEach((canvas, i) =>
      drawWeaponInlay(canvas.getContext('2d'), { rank: i + 1, path: pick }, 50, 60, 0, 9));
    const forge = root.querySelector('[data-forge]'), swap = root.querySelector('[data-switch]');
    const status = root.querySelector('[role="status"]');
    const commit = forgeNext => {
      const success = setWeaponForm(game, plan, pick, forgeNext);
      feedback = success ? `Equipped ${setting(rank + Number(forgeNext), pick)}.` : 'Your equipment or supplies changed. Review the requirements.';
      render(body);
    };
    if (forge) forge.onclick = () => commit(true);
    if (swap) swap.onclick = () => commit(false);
    for (const b of root.querySelectorAll('[data-pick], [data-hand]')) {
      b.onclick = () => {
        family = b.dataset.hand || family;
        pick = b.dataset.pick;
        feedback = '';
        render(body);
      };
    }
    body.replaceChildren(root);
    body.scrollTop = scroll;
    if (focused) root.querySelector(`[data-pick="${pick}"]`)?.focus({ preventScroll: true });

    // Update numbers in place. Auto battle can continue behind this window.
    const update = () => {
      const p = growthPlan(game, family);
      if (!p || p.id !== id || p.rank !== rank || p.path !== path) { render(body); return; }
      root.querySelector('[data-kills]').textContent = `${p.kills.toLocaleString()}${next ? ' / ' + next.kills.toLocaleString() : ''} kills`;
      root.querySelector('[data-bosses]').textContent = `${p.bosses.toLocaleString()}${next?.bosses ? ' / ' + next.bosses : ''} bosses`;
      root.querySelector('progress').value = p.kills;
      root.querySelectorAll('[data-have]').forEach((label, i) => {
        const { have, qty } = p.materials[i];
        label.textContent = `${have} / ${qty}`;
        label.classList.toggle('short', have < qty);
      });
      if (forge) forge.disabled = !p.ready;
      if (swap) swap.disabled = p.blocked;
      const note = p.blocked ? 'Finish combat actions or leave the arena to make changes.'
        : feedback || (next && !p.ready ? 'Reach the milestones and carry the materials in your bag.' : '');
      if (status.textContent !== note) status.textContent = note;
      setTimeout(() => { if (root.isConnected && ui.modal?.render === render) update(); }, 700);
    };
    update();
  };
  ui.openModal('Weapon growth', render, { back });
}
