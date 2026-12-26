// The kite field window (Wau Kite-making, src/game/wau.js), opened from a
// field's windsock. Three tabs, every tappable thing a finger-sized <button>:
//   Fly    the wind here and at the other fields, your flight (a bar through
//          its ticks, the gusts as three dots) and a big Tug button that
//          lights up in a gust's window; Fly and the auto fly switch.
//   Kites  every kite: the level, the wind it needs, how many you carry and
//          how worn the one in hand is; fly a chosen one, or hang one at home.
//   Make   to the nearest kite-maker's bench (the shared recipe menu there).
// Redraws on the game's 'wau' event. Does nothing without a DOM.
import { activityRack } from './activityRack.js';
import { setGameTimeout } from '../core/loop-controller.js';
import { formatNumber } from '../core/utils.js';
import { itemIconSVG, skillIconSVG } from '../render/icons.js';
import { WAU_KITES, KITE_BY_ID, WAU_FIELDS, FLIGHT_TICKS, GUST_AT, gustTicks, KITE_FLIGHTS, FESTIVAL_EVERY } from '../data/wau.js';
import { windAt, festivalIn } from '../game/wau.js';

const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const TABS = [{ id: 'fly', name: 'Fly' }, { id: 'kites', name: 'Kites' }, { id: 'make', name: 'Make' }];
const windWord = (w) => (!w ? 'storm: grounded' : w < 0.4 ? 'light' : w < 0.6 ? 'steady' : w < 0.8 ? 'brisk' : 'strong');

function flyHTML(game, obj) {
  const W = game.wau, f = W.fieldOf(obj), a = game.player.action, flying = a?.type === 'wau' && a.obj === obj && a.t > 0;
  const wind = W.wind(obj), days = festivalIn(game);
  let html = `<div class="home-row"><span class="hwk-head">${skillIconSVG('wau', 26)}<span><b>Wau Kite-making ${W.level}</b>`
    + `<small>${esc(f.name)} · wind ${windWord(wind)} (${Math.round(wind * 100)}) · ${formatNumber(W.flights)} flights</small></span></span></div>`;
  html += `<div class="home-sub">${days ? `Kite festival in ${days} day${days > 1 ? 's' : ''}: every ${FESTIVAL_EVERY}th day, each flight wins prize money.` : '<b>Kite festival today!</b> Every flight wins prize money.'}</div>`;
  if (flying) {
    const duration = gustTicks(a.kite), perk = KITE_BY_ID[a.kite]?.perk;
    const gusts = GUST_AT.map((at, i) => (a.tugged.includes(i) ? '●' : a.t >= at + duration ? '×' : a.t >= at ? '◉' : '○')).join(' ');
    const gust = W.gustOpen(a), open = gust >= 0 && !a.tugged.includes(gust);
    html += `<div class="hwk-cust">${itemIconSVG(a.kite, 34)}<span class="hwk-txt"><b>Flying your ${esc(game.wau.kiteName(a.kite))}</b><small>Gusts ${gusts}</small>`
      + (perk ? `<small>${esc(perk.text)}</small>` : '')
      + `<span class="hwk-pat"><span style="width:${Math.round(100 * a.t / FLIGHT_TICKS)}%"></span></span></span></div>`
      + `<button type="button" class="wm-go wau-tug${open ? ' on' : ''}" data-tug="1"${open ? '' : ' disabled'}>${open ? 'Tug the string!' : 'Wait for a gust…'}</button>`;
  } else {
    const why = W.whyNot(obj);
    html += `<button type="button" class="wm-go wau-tug" data-fly="1"${why ? ' disabled' : ''}>Fly ${W.bestKite(obj) ? `your ${esc(game.wau.kiteName(W.bestKite(obj).id))}` : 'a kite'}</button>`;
    if (why) html += `<div class="modal-hint">${esc(why)}</div>`;
  }
  html += `<div class="home-row"><span><b>Auto fly</b><small>${game.autoGather ? 'On: launches again as a kite lands, and tugs at two gusts of three.' : 'Off: launch each flight and tug yourself.'}</small></span>`
    + `<button type="button" class="wm-go${game.autoGather ? ' on' : ''}" data-auto="1">${game.autoGather ? 'Turn off' : 'Turn on'}</button></div>`;
  html += '<div class="skill-group">The kite fields</div><div class="sgx-spots">' + WAU_FIELDS.map((fl) => {
    const w = windAt(fl, game.playMs), locked = fl.level > W.level;
    return `<div class="sgx-spot${locked ? ' locked' : ''}"><span class="sgx-spot-ic">🪁<span class="sgx-spot-lv">${locked ? '&#128274;' : ''}${fl.level}</span></span>`
      + `<span class="sgx-spot-txt"><b>${esc(fl.name)}</b><small>Wind now ${windWord(w)} (${Math.round(w * 100)}) · lifts kites needing up to ${Math.round(w * 100)}</small></span></div>`;
  }).join('') + '</div>';
  return html;
}

function kitesHTML(game, obj) {
  const W = game.wau, wind = W.wind(obj), home = game.home?.owned;
  return `<div class="modal-hint">A kite lasts ${KITE_FLIGHTS} flights. A heavier kite needs more wind: fly it at a windier field. ${home ? 'Hang one on the pole beside your home.' : ''}</div><div class="sgx-spots">` + WAU_KITES.map((k) => {
    const have = game.inventory.count(k.id), locked = k.level > W.level, lifts = k.wind <= wind;
    return `<div class="sgx-spot${locked ? ' locked' : ''}"><span class="sgx-spot-ic">${itemIconSVG(k.id, 30)}<span class="sgx-spot-lv">${locked ? '&#128274;' : ''}${k.level}</span></span>`
      + `<span class="sgx-spot-txt"><b>${esc(k.name)}</b><small>Needs wind ${Math.round(k.wind * 100)}${lifts ? '' : ' (too light here now)'} · you have ${formatNumber(have)}${have && W.wear[k.id] ? `, ${KITE_FLIGHTS - W.wear[k.id]} flights left in one` : ''}</small>`
      + (k.perk ? `<small>${esc(k.perk.text)}</small>` : '') + '</span>'
      + (have && !locked ? `<button type="button" class="wm-go" data-flyk="${esc(k.id)}"${lifts ? '' : ' disabled'}>Fly</button>` : '')
      + (have && home ? `<button type="button" class="wm-go" data-hang="${esc(k.id)}">Hang</button>` : '') + '</div>';
  }).join('') + '</div>';
}

function kiteModels(game,rack,body,tab,obj){
  const W=game.wau,a=game.player.action,wind=W.wind(obj);
  const flying=tab==='fly'&&a?.type==='wau'&&a.obj===obj&&a.t>0&&KITE_BY_ID[a.kite];
  const best=W.bestKite(obj);
  const list=flying?[flying]:tab==='fly'&&best?[best]:WAU_KITES;
  const entries=list.map(k=>{
    const gust=flying?W.gustOpen(a):-1;
    const open=gust>=0&&!a.tugged.includes(gust);
    const state=open?'gust':gust>=0?'tug':'float';
    const row={name:k.name,key:k.id,subject:{type:'wau',id:k.id,wind,state,flying:!!flying,
      progress:flying?a.t/FLIGHT_TICKS:0},hint:k.examine};
    if(flying){
      row.hint=open?'Tap the kite to catch this gust':gust>=0?'String taut!':'Watch for a gust';
      if(open){
        row.label='Tug the string';
        row.run=()=>body.querySelector('[data-tug]')?.click();
        row.tap=true;
      }
    }else{
      const own=game.inventory.count(k.id);
      row.hint='Wind '+Math.round(100*wind)+' / '+Math.round(100*k.wind)+' needed · '+
        (own?KITE_FLIGHTS-(W.wear[k.id]||0)+' flights left · ':'')+(k.perk?.text||k.examine);
      const fly=body.querySelector('[data-flyk="'+k.id+'"]');
      if(fly&&!fly.disabled){row.label='Fly '+k.name;row.run=()=>fly.click();}
    }
    return row;
  });
  rack(body,flying?'in-air':tab,entries,best?.id,{yaw:-.197,tilt:.086,after:flying?'.wau-tug':null});
}

/** Open the kite field window for a field's windsock. */
export function openWau(ui, obj, tab = 'fly') {
  const game = ui.game;
  const rack=activityRack(game);
  let cur = tab;
  const render = (body) => {
    rack.remember();
    body.innerHTML = `<div class="sgx-chips home-tabs">${TABS.map((t) => `<button type="button" class="sgx-chip${t.id === cur ? ' on' : ''}" data-tab="${t.id}">${t.name}</button>`).join('')}</div>`
      + `<div class="home-body">${cur === 'kites' ? kitesHTML(game, obj) : flyHTML(game, obj)}</div>`;
    if(game.camera?.view3d) kiteModels(game,rack,body,cur,obj);
    body.onclick = (ev) => {
      const b = ev.target.closest?.('button');
      if (!b || ui.modal?.kind !== 'wau') return;
      const d = b.dataset, W = game.wau;
      if (d.tab === 'make') { ui.closeModal(); game.goToNearest(['wau_bench']); return; }
      if (d.tab) cur = d.tab;
      else if (d.tug) W.tug();
      else if (d.fly) W.fly(obj);
      else if (d.flyk) { W.fly(obj, d.flyk); cur = 'fly'; }
      else if (d.hang) W.hang(d.hang);
      else if (d.auto) game.toggleAutoGather(!game.autoGather);
      const sc = body.scrollTop; render(body); body.scrollTop = sc;
    };
  };
  ui.openModal(game.wau.fieldOf(obj)?.name || 'Kite field', render);
  ui.modal.kind = 'wau';
}

/** Wire the kite field window to the game (once, from UI.init). */
export function installWauUI(ui) {
  if (typeof document === 'undefined' || ui._wauUI) return;
  ui._wauUI = true;
  ui.bus.on('wauopen', (obj) => openWau(ui, obj));
  // Redraw on each flight's news (a gust coming, a tug, a landing), at most a few times a second.
  let queued = false;
  ui.bus.on('wau', (what) => {
    if (ui.modal?.kind !== 'wau') return;
    const draw = () => { queued = false; if (ui.modal?.kind === 'wau' && ui.el?.modalBody) { const b = ui.el.modalBody, sc = b.scrollTop; ui.modal.render(b); b.scrollTop = sc; } };
    if (what === 'gustin' || what === 'gust') { draw(); return; }   // the Tug button lights up at once
    if (queued) return;
    queued = true;
    setGameTimeout(draw, 150);
  });
}
