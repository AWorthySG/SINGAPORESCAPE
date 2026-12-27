// The orchid house window (Orchid Breeding, src/game/orchids.js), opened from a
// house's board. Four tabs, every tappable thing a finger-sized <button>:
//   Pots         the house's pots as cards (the hawker stall's card styles):
//                what grows in each, a bar to its bloom, and Cut or Pot; and
//                the auto gather switch, which cuts and repots for you.
//   Cross        the crosses you can make now among the blooms here, then the
//                Orchid Registry: every hybrid, its parents, and whether it's in.
//   Nursery      seedlings of the hybrids you've registered, for coins.
//   Shade-house  the next tier of the shade-house beside your home (Construction).
// Redraws on the game's 'orchids' event. Does nothing without a DOM.
import { activityRack } from './activityRack.js';
import { orchidStage } from '../render/orchidart.js';
import { setGameTimeout } from '../core/loop-controller.js';
import { formatNumber } from '../core/utils.js';
import { itemIconSVG, skillIconSVG } from '../render/icons.js';
import { ORCHIDS, ORCHID_BY_ID, HYBRIDS, SHADE_TIERS, CROSS_SEEDLINGS } from '../data/orchids.js';
import { getItem } from '../data/items.js';
import { TICK_MS } from '../config.js';
import { itemSourceButtonHTML, openItemSourceFromButton } from './skillguideui.js';
import { openCustomPurchase } from './purchaseui.js';

const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const TABS = [{ id: 'pots', name: 'Pots' }, { id: 'cross', name: 'Cross' }, { id: 'nursery', name: 'Nursery' }, { id: 'shade', name: 'Shade-house' }];
const short = (n) => (n >= 1e9 ? `${(n / 1e9).toFixed(1)}B` : n >= 1e6 ? `${(n / 1e6).toFixed(1)}M` : n >= 1e4 ? `${(n / 1e3).toFixed(1)}K` : formatNumber(Math.round(n)));
const secs = (ticks) => `${Math.ceil(ticks * TICK_MS / 1000)}s`;

function potsHTML(game, house) {
  const h = game.orchids, pots = h.pots[house] || [];
  let html = `<div class="home-row"><span class="hwk-head">${skillIconSVG('orchids', 26)}<span><b>Orchid Breeding ${h.level}</b>`
    + `<small>${house === 'home' ? 'Your shade-house' : 'The Botanic orchid house'} · ${pots.length} pots · ${formatNumber(h.cut)} cut, ${Object.keys(h.registry).length} of ${HYBRIDS.length} hybrids registered</small></span></span></div>`;
  html += `<div class="home-row"><span><b>Auto gather</b><small>${game.autoGather ? 'On: cuts each bloom and repots with your best seedling, pot after pot.' : 'Off: tap Cut or Pot for each pot.'}</small></span>`
    + `<button type="button" class="wm-go${game.autoGather ? ' on' : ''}" data-auto="1">${game.autoGather ? 'Turn off' : 'Turn on'}</button></div>`;
  if (!pots.length) return `${html}<div class="modal-hint">No pots here yet.</div>`;
  const best = h.seedlings()[0];
  html += '<div class="hwk-queue">' + pots.map((p, i) => {
    const st = h.stateOf(p), o = ORCHID_BY_ID[p.kind];
    const icon = o ? itemIconSVG(st === 'bloom' ? o.spray : o.seedling, 34) : '<span class="hwk-face">🪴</span>';
    const line = st === 'bloom' ? `In bloom: ${o.sprays[0]}-${o.sprays[1]} sprays to cut` : st === 'growing' ? `Growing: about ${secs(p.growLeft)} to bloom` : best ? `Empty: pot ${aOrAn(best.name.toLowerCase())}` : 'Empty: no seedlings to pot';
    const btn = st === 'bloom' ? `<button type="button" class="wm-go" data-cut="${i}">Cut</button>`
      : st === 'empty' ? `<button type="button" class="wm-go" data-pot="${i}"${best ? '' : ' disabled'}>Pot</button>` : '';
    return `<div class="hwk-cust">${icon}<span class="hwk-txt"><b>${esc(o ? o.name : `Pot ${i + 1}`)}</b><small>${esc(line)}</small>`
      + (st === 'growing' ? `<span class="hwk-pat"><span style="width:${Math.round(h.progress(p) * 100)}%"></span></span>` : '') + `</span>${btn}</div>`;
  }).join('') + '</div>';
  const mine = h.ownSeedlings();
  html += `<div class="home-sub">Seedlings in your pack: ${mine.length ? mine.map((o) => `${formatNumber(game.inventory.count(o.seedling))} ${esc(o.name)}`).join(', ') : 'none (Farmer Lim sells species seedlings)'}</div>`;
  if (best) html += `<div class="home-sub">A ${esc(best.name.toLowerCase())} pays about ${short(h.cycleXp(best.id))} XP a pot, potting and cutting.</div>`;
  return html;
}

function crossHTML(game, house) {
  const h = game.orchids, can = h.crosses(house);
  let html = '<div class="modal-hint">Two orchids in bloom in this house whose kinds make a hybrid can be crossed: the pollinated flower\'s seed pod gives '
    + `${CROSS_SEEDLINGS} hybrid seedlings. Grow one to bloom and cut it to register the hybrid.</div>`;
  html += can.length ? '<div class="hwk-queue">' + can.map((c, i) => `<div class="hwk-cust">${itemIconSVG(c.hybrid.seedling, 34)}<span class="hwk-txt"><b>${esc(c.hybrid.name)}</b>`
    + `<small>${esc(ORCHID_BY_ID[c.mother.kind].name)} x ${esc(ORCHID_BY_ID[c.father.kind].name)}${h.registry[c.hybrid.id] ? ' · registered' : ' · new!'}</small></span>`
    + `<button type="button" class="wm-go" data-cross="${i}">Cross</button></div>`).join('') + '</div>'
    : '<div class="home-sub">No crosses here right now: bloom two parents of a hybrid below side by side in this house.</div>';
  html += '<div class="skill-group">The Orchid Registry</div><div class="sgx-spots">' + HYBRIDS.map((o) => {
    const got = h.registry[o.id], locked = o.level > h.level;
    return `<div class="sgx-spot${locked ? ' locked' : ''}"><span class="sgx-spot-ic">${itemIconSVG(o.spray, 30)}<span class="sgx-spot-lv">${locked ? '&#128274;' : ''}${o.level}</span></span>`
      + `<span class="sgx-spot-txt"><b>${got ? '✓ ' : ''}${esc(o.name)}</b><small>${esc(ORCHID_BY_ID[o.parents[0]].name)} x ${esc(ORCHID_BY_ID[o.parents[1]].name)}</small>`
      + `<small>${got ? `Registered · ${formatNumber(got)} sprays cut` : locked ? `Needs Orchid Breeding ${o.level}` : 'Not yet bred'}</small></span></div>`;
  }).join('') + '</div>';
  return html;
}

function nurseryHTML(game) {
  const h = game.orchids, list = HYBRIDS.filter((o) => h.registry[o.id]);
  if (!list.length) return '<div class="modal-hint">The nursery grows seedlings of every hybrid in the Orchid Registry. Breed and register one first (the Cross tab).</div>';
  const coins = game.inventory.count('coins');
  return `<div class="modal-hint">Seedlings of your registered hybrids. You have ${formatNumber(coins)} coins.</div><div class="sgx-spots">` + list.map((o) => {
    const p = h.nurseryPrice(o.id), available = h.nurseryLimit(o.id);
    return `<div class="sgx-spot"><span class="sgx-spot-ic">${itemIconSVG(o.seedling, 30)}<span class="sgx-spot-lv">${o.level}</span></span>`
      + `<span class="sgx-spot-txt"><b>${esc(o.name)}</b><small>${formatNumber(p)} coins each · you have ${formatNumber(game.inventory.count(o.seedling))}</small></span>`
      + `<span class="sgx-spot-btns buy-actions"><button type="button" class="wm-go" data-buy="${esc(o.id)}" data-n="1"${available >= 1 ? '' : ' disabled'}>Buy 1</button>`
      + `<button type="button" class="wm-go" data-buy="${esc(o.id)}" data-n="10"${available >= 10 ? '' : ' disabled'}>Buy 10</button>`
      + `<button type="button" class="wm-go buy-custom" data-custom="${esc(o.id)}"${available >= 1 ? '' : ' disabled'}>Custom</button></span></div>`;
  }).join('') + '</div>';
}

function shadeHTML(game) {
  const h = game.orchids, cur = SHADE_TIERS[h.shade], next = h.nextShade(), why = h.whyNotShade();
  let html = `<div class="home-row"><span><b>${esc(cur.name)}</b><small>${esc(cur.desc)}</small></span></div>`;
  if (!next) return `${html}<div class="modal-hint">${esc(why)}</div>`;
  const costs = Object.entries(next.cost.items || {}).map(([id, n]) => `${formatNumber(n)} × ${itemSourceButtonHTML(id, getItem(id).name)}`);
  if (next.cost.coins) costs.unshift(`${formatNumber(next.cost.coins)} coins`);
  html += `<div class="home-row"><span><b>Next: ${esc(next.name)}</b><small>${esc(next.desc)} · Construction ${next.level} · ${costs.join(', ')}</small></span>`
    + `<button type="button" class="wm-go home-buy" data-build="1"${why ? ' disabled' : ''}>Build</button></div>`;
  if (why) html += `<div class="modal-hint">${esc(why)}</div>`;
  return html;
}

function orchidModels(game,rack,body,tab,house){
  const h=game.orchids,pots=h.pots[house]||[];
  let entries=[],preferred;
  const model=(id,stage=3)=>({type:'orchids',id,cross:tab==='cross',stage});
  if(tab==='cross'||tab==='nursery'){
    const possible=h.crosses(house);
    entries=HYBRIDS.map(o=>{
      const i=possible.findIndex(c=>c.hybrid.id===o.id);
      const can=tab==='cross'&&i>=0;
      const parents=o.parents.map(id=>ORCHID_BY_ID[id].name).join(' × ');
      const result=h.registry[o.id]?'Registered':'Unregistered';
      return {key:o.id,name:o.name,subject:model(o.id),
        hint:tab==='cross'?parents+' · '+result:result+' · '+o.examine,
        label:can?'Cross these blooms':'',run:can?()=>body.querySelector('[data-cross="'+i+'"]')?.click():null};
    });
    preferred=tab==='cross'?possible[0]?.hybrid.id:HYBRIDS.find(o=>h.registry[o.id])?.id;
  }else if(tab==='pots'){
    const seedlings=h.seedlings(),empty=pots.find(p=>!p.kind);
    entries=pots.map((p,i)=>{
      const stage=orchidStage(p),o=ORCHID_BY_ID[p.kind];
      const hint=!stage?seedlings.length?'Choose a seedling below the pots in the list':'Farmer Lim sells orchid seedlings':
        stage===3?'In bloom · '+o.sprays.join('–')+' sprays':(stage===1?'Leaves':'Flower spike')+' · '+secs(p.growLeft)+' to bloom';
      const key='pot'+i,entry={key,name:'Pot '+(i+1)+' · '+(o?.name||'Empty'),hint,subject:model(p.kind,stage)};
      if(stage===3){
        entry.label='Cut sprays';entry.run=()=>body.querySelector('[data-cut="'+i+'"]')?.click();
      }
      return entry;
    });
    if(empty)for(const o of seedlings){
      const i=pots.indexOf(empty);
      entries.push({key:o.id,name:'Plant · '+o.name,subject:model(o.id),
        hint:'Bloom preview · '+formatNumber(game.inventory.count(o.seedling))+' seedlings · '+short(h.cycleXp(o.id))+' XP per cycle',
        label:'Plant in pot '+(i+1),run:()=>{ if(h.stateOf(empty)==='empty')h.tend(empty,o.id); }});
    }
    preferred=entries.find(e=>e.label)?.key||entries.find(e=>e.subject.stage)?.key;
    if(!entries.length)entries=ORCHIDS.map(o=>({key:o.id,name:o.name,subject:model(o.id),hint:o.examine}));
  }
  rack(body,tab,entries,preferred,{yaw:-.246,tilt:.238,interval:82});
}

const aOrAn = (w) => `${/^[aeiou]/i.test(w) ? 'an' : 'a'} ${w}`;

/** Open the orchid house window for a house ('botanic' or 'home') at a tab. */
export function openOrchids(ui, house = 'botanic', tab = 'pots') {
  const game = ui.game;
  const rack=activityRack(game);
  let cur = tab;
  const render = (body) => {
    const tabs = TABS.filter((t) => t.id !== 'shade' || house === 'home' || game.home?.owned);
    rack.remember();
    body.innerHTML = `<div class="sgx-chips home-tabs">${tabs.map((t) => `<button type="button" class="sgx-chip${t.id === cur ? ' on' : ''}" data-tab="${t.id}">${t.name}</button>`).join('')}</div>`
      + `<div class="home-body">${cur === 'cross' ? crossHTML(game, house) : cur === 'nursery' ? nurseryHTML(game) : cur === 'shade' ? shadeHTML(game) : potsHTML(game, house)}</div>`;
    if(game.camera?.view3d) orchidModels(game,rack,body,cur,house);
    body.onclick = (ev) => {
      const b = ev.target.closest?.('button');
      if (!b || ui.modal?.kind !== 'orchids') return;
      const d = b.dataset, h = game.orchids, pots = h.pots[house] || [];
      if (d.itemSource) { openItemSourceFromButton(ui, body, b, 'Orchid house'); return; }
      if (d.tab) cur = d.tab;
      else if (d.auto) game.toggleAutoGather(!game.autoGather);
      else if (d.cut) h.start(pots[Number(d.cut)], 'cut');
      else if (d.pot) h.tend(pots[Number(d.pot)]);
      else if (d.cross) { const c = h.crosses(house)[Number(d.cross)]; if (c) h.start(c.mother, 'cross', null, c.father); }
      else if (d.custom) {
        ev.stopPropagation();
        const o = ORCHID_BY_ID[d.custom];
        return openCustomPurchase(ui, b, {
          name: getItem(o.seedling).name, icon: o.seedling, price: h.nurseryPrice(o.id),
          available: () => h.nurseryLimit(o.id), buy: (n) => h.buySeedlings(o.id, n),
        });
      }
      else if (d.buy) h.buySeedlings(d.buy, Number(d.n) || 1);
      else if (d.build) h.buildShade();
      const sc = body.scrollTop; render(body); body.scrollTop = sc;
    };
  };
  ui.openModal(house === 'home' ? 'Your shade-house' : 'Botanic orchid house', render);
  ui.modal.kind = 'orchids';
}

/** Wire the orchid house window to the game (once, from UI.init). */
export function installOrchidUI(ui) {
  if (typeof document === 'undefined' || ui._orchidUI) return;
  ui._orchidUI = true;
  ui.bus.on('orchidopen', (house) => openOrchids(ui, house || 'botanic'));
  // Redraw on the house's news (a bloom, a cut), at most a few times a second.
  let queued = false;
  ui.bus.on('orchids', () => {
    if (ui.modal?.kind !== 'orchids' || queued) return;
    queued = true;
    setGameTimeout(() => { queued = false; if (ui.modal?.kind === 'orchids' && ui.el?.modalBody) { const b = ui.el.modalBody, sc = b.scrollTop; ui.modal.render(b); b.scrollTop = sc; } }, 150);
  });
}
