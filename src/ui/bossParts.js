import { partPlan, choosePart } from '../game/bossParts.js';
import { getItem } from '../data/items.js';
import { itemIconSVG } from '../render/icons.js';

function makeChooser(ui, bar, npc, plan) {
  const menu = bar.ownerDocument.createElement('details');
  menu.className = 'boss-parts';
  menu.innerHTML = `<summary><strong></strong><span></span></summary>
    <div class="part-list">
      <div>Break up to ${plan.limit}. Aim direct hits at a part to weaken the foe. Collect the item on victory.</div>
      ${plan.parts.map(part => `<button type="button">
        ${itemIconSVG(part.item, 32)}
        <span><b>${part.name}</b> <small></small><br>${getItem(part.item).name}</span>
        <strong></strong>
      </button>`).join('')}
    </div>`;
  const summary = menu.querySelector('summary');
  const rows = Array.from(menu.querySelectorAll('button'), (button, i) => {
    button.addEventListener('click', () => {
      if (ui._battleCardFoe !== npc || partPlan(ui.game, npc) !== plan) return;
      choosePart(ui.game, npc, i);
      menu.open = false;
      summary.focus({ preventScroll: true });
      renderBossParts(ui, npc);
    });
    return { button, status: button.querySelector('small'), effect: button.querySelector('strong') };
  });
  menu.addEventListener('keydown', e => {
    if (e.key !== 'Escape' || !menu.open) return;
    e.stopPropagation();
    menu.open = false;
    summary.focus({ preventScroll: true });
  });
  // A pointer on the ground should close the list even on touch browsers
  // where tapping a summary doesn't give it focus.
  const outside = e => { if (!menu.contains(e.target)) menu.open = false; };
  const doc = bar.ownerDocument;
  const detach = () => doc.removeEventListener('pointerdown', outside, true);
  menu.addEventListener('toggle', () => {
    if (menu.open && menu.isConnected) doc.addEventListener('pointerdown', outside, true);
    else detach();
  });
  bar.appendChild(menu);
  return {
    plan, rows, summary, label: summary.querySelector('strong'), count: summary.querySelector('span'),
    remove() { detach(); menu.remove(); },
  };
}

const write = (node, value) => { if (node.textContent !== value) node.textContent = value; };
const progress = part => Math.floor(100 * part.damage / part.need) + '%';

// Keep native focus, open state and scroll position while the combat HUD
// refreshes. Only replace the menu when the actual encounter changes.
export function renderBossParts(ui, npc) {
  const bar = ui.el.bossBar;
  if (!bar?.ownerDocument?.createElement || !bar.appendChild) return;
  const plan = partPlan(ui.game, npc);
  if (ui._partChooser && ui._partChooser.plan !== plan) {
    ui._partChooser.remove();
    ui._partChooser = null;
  }
  if (!plan) return;
  const view = ui._partChooser ||= makeChooser(ui, bar, npc, plan);
  const target = plan.parts[plan.active];
  const done = plan.count >= plan.limit;
  write(view.label, target ? target.name + ' ' + progress(target) : done ? 'Parts broken' : 'Aim at a part');
  write(view.count, plan.count + '/' + plan.limit);
  const fill = target ? progress(target) : done ? '100%' : '0%';
  if (fill !== view.fill) {
    view.summary.style.setProperty('--part-progress', fill);
    view.fill = fill;
  }
  view.rows.forEach(({ button, status, effect }, i) => {
    const part = plan.parts[i], aimed = target === part;
    const disabled = done || part.broken;
    if (button.disabled !== disabled) button.disabled = disabled;
    if (button.getAttribute('aria-pressed') !== String(aimed)) button.setAttribute('aria-pressed', String(aimed));
    const cost = part.damage ? progress(part) + ' done' : (part.fraction * 100) + '% HP';
    write(status, part.broken ? 'Broken' : done ? 'Locked' : aimed ? 'Stop aiming' : cost);
    write(effect, i === 2 && plan.spent ? 'Blocked once' : part.effect);
  });
}
