// The tinker's bench's own windows (Tinkering, src/game/tinkering.js):
//   Take apart    the gear in your pack, each with the parts it would give, and
//                 one button for every spare piece (what bulk dismantle would
//                 take: never something you'd wear, never boss gear).
//   Your gadgets  the gadgets you carry, what each does for which skill, and
//                 how much wear is left before it needs a repair kit.
// One card a row (the gear window's row style), finger-sized buttons.
import { showItemModel } from './itemModel.js';
import { getItem } from '../data/items.js';
import { SKILL_BY_ID } from '../data/skills.js';
import { itemIconSVG } from '../render/icons.js';
import { isSalvageable } from '../game/salvage.js';
import { partsOf } from '../game/tinkering.js';
import { REPAIR_KIT, SCRAP, FINE, BOSS } from '../data/tinkering.js';
import { qualityName } from '../game/loot.js';

const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const num = (n) => n.toLocaleString('en-GB');

const backTo = (ui, object) => {
  if (!object) return '';
  return '<div class="dialogue-options"><div class="dialogue-option" data-back="1">Back to the bench</div></div>';
};
const purse = (g) => `<div class="gear-stats tk-purse">${num(g.inventory.count(SCRAP))} scrap · ${num(g.inventory.count(FINE))} fine · ${num(g.inventory.count(BOSS))} boss parts · ${num(g.inventory.count(REPAIR_KIT))} repair kits</div>`;

/** The Take apart window's body (no DOM: the tests read it). */
export function takeApartHTML(game) {
  const tk = game.tinkering, spare = new Set(tk.spareSlots());
  const rows = [];
  game.inventory.slots.forEach((s, i) => {
    if (!s || !isSalvageable(s.id) || getItem(s.id).gadget) return;
    const p = partsOf(s.id, s.q || 'plain');
    const gives = [`${p.scrap} scrap`, p.fine ? `${p.fine} fine` : '', p.boss ? `${p.boss[0]}-${p.boss[1]} boss` : ''].filter(Boolean).join(', ');
    rows.push(`<div class="gear-row tk-row${spare.has(i) ? ' spare' : ''}"><span class="gear-ic">${itemIconSVG(s.id, 30)}</span>`
      + `<div class="gear-info"><div class="gear-name"><b>${esc(qualityName(s.id, s.q))}</b>${spare.has(i) ? '<span class="gear-tag own">Spare</span>' : ''}${p.boss ? '<span class="gear-tag lock">Boss gear</span>' : ''}</div>`
      + `<div class="gear-stats">Gives ${gives} parts</div></div>`
      + `<button type="button" class="gear-tab tk-btn" data-apart="${i}">Take apart</button></div>`);
  });
  return `<div class="modal-hint">Spare gear becomes parts for gadgets and repair kits, with a little Tinkering XP. Good gear (level 60 and up, or Superior quality) gives fine parts too; a boss's own gear gives boss parts.</div>`
    + purse(game)
    + (spare.size ? `<button type="button" class="wm-go tk-all" data-all="1">Take apart all ${spare.size} spare piece${spare.size === 1 ? '' : 's'}</button>` : '')
    + (rows.length ? `<div class="gear-list">${rows.join('')}</div>` : '<div class="modal-hint">No gear in your pack to take apart.</div>');
}

export function openTakeApart(ui, object = null) {
  const g = ui.game;
  const render = (body) => {
    body.innerHTML = takeApartHTML(g) + backTo(ui, object);
    body.onclick = (e) => {
      const b = e.target.closest('[data-apart],[data-all],[data-back]');
      if (!b) return;
      if (b.dataset.back) { ui.openRecipeMenu('tinkering', object); return; }
      if (b.dataset.all) g.tinkering.takeApartAll();
      else g.tinkering.takeApart(Number(b.dataset.apart));
      render(body);
    };
  };
  ui.openModal('Take apart', render);
  ui.modal.kind = 'takeapart';
}

/** The Your gadgets window's body. */
export function gadgetsHTML(game) {
  const list = game.tinkering.carried();
  const rows = list.map((x) => {
    const pct = Math.round((x.left / x.grade.uses) * 100);
    const skills = x.skills.map((s) => SKILL_BY_ID[s]?.name || s).join(', ');
    return `<div class="gear-row tk-row${x.left <= 0 ? ' locked' : ''}"><span class="gear-ic">${itemIconSVG(x.id, 30)}</span>`
      + `<div class="gear-info"><div class="gear-name"><b>${esc(getItem(x.id).name)}</b><span class="gear-tag own">${esc(skills)}</span></div>`
      + `<div class="gear-stats">${esc(x.text)}</div>`
      + (x.wears ? `<div class="mastery-bar tk-wear"><span style="width:${pct}%"></span></div>`
      + `<div class="gear-stats">${x.left > 0 ? `${num(x.left)} of ${num(x.grade.uses)} uses left` : 'Worn out: carry a repair kit and it patches itself up'}</div>` : '<div class="gear-stats">Never wears out</div>')
      + (game.camera?.view3d?.itemType?'<button type="button" data-machine="'+esc(x.id)+'" aria-expanded="false">Inspect &amp; compare grades</button>':'')
      + '</div></div>';
  });
  return `<div class="modal-hint">Carry a gadget and it helps the skill it serves (the best one of each skill counts). Each use wears it; worn out, it takes a repair kit from your pack by itself.</div>`
    + purse(game)
    + (rows.length ? `<div class="gear-list">${rows.join('')}</div>` : '<div class="modal-hint">You carry no gadgets yet. Build one at this bench (Gadgets).</div>');
}

export function openGadgets(ui, object = null) {
  const g = ui.game;
  ui.openModal('Your gadgets', (body) => {
    body.innerHTML = gadgetsHTML(g) + backTo(ui, object);
    let active,model;
    if(g.camera?.view3d?.itemType)for(const button of body.querySelectorAll('[data-machine]')){
      button.onclick=()=>{
        const close=active===button;
        model?.root.remove();
        active?.setAttribute('aria-expanded','false');
        active=null;
        if(close)return;
        model=showItemModel(button.closest('.tk-row'),g,button.dataset.machine);
        if(!model)return;
        active=button;
        button.setAttribute('aria-expanded','true');
        button.scrollIntoView?.({block:'nearest'});
      };
    }
    body.onclick = (e) => { if (e.target.closest('[data-back]')) ui.openRecipeMenu('tinkering', object); };
  });
  ui.modal.kind = 'gadgets';
}

