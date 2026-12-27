// The bird corner window (Songbird Keeping, src/game/songbirds.js), opened from
// the corner's board. Three tabs, every tappable thing a finger-sized <button>:
//   Birds    your birds as cards (their song towards its best, sessions, food
//            in your pack): Train, Sing (on contest Sunday) and Rehome; while
//            one trains, its session (a bar, the pauses as dots) and a big
//            Whistle back button that lights up in a pause; the auto switch.
//   Keeper   the hand-reared fledglings for sale, by level.
//   Contest  the Sunday singing contest: when it is, the prizes, your ribbons.
// Redraws on the game's 'songbirds' event. Does nothing without a DOM.
import { activityRack } from './activityRack.js';
import { setGameTimeout } from '../core/loop-controller.js';
import { formatNumber } from '../core/utils.js';
import { birdIconSVG, skillIconSVG, itemIconSVG } from '../render/icons.js';
import { BIRD_BY_ID, SONGBIRDS, SESSION_TICKS, PAUSE_AT, PRIZES, CONTEST_EVERY } from '../data/songbirds.js';
import { isContestDay, contestIn } from '../game/songbirds.js';
import { getItem } from '../data/items.js';
import { openCustomPurchase } from './purchaseui.js';

const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const TABS = [{ id: 'birds', name: 'Birds' }, { id: 'keeper', name: 'Keeper' }, { id: 'contest', name: 'Contest' }];

function birdsHTML(game) {
  const B = game.songbirds, a = game.player.action, training = a?.type === 'songbird' && !a.contest && a.t > 0;
  let html = `<div class="home-row"><span class="hwk-head">${skillIconSVG('songbirds', 26)}<span><b>Songbird Keeping ${B.level}</b>`
    + `<small>${B.birds.length} of ${B.cages()} cages · ${formatNumber(B.sessions)} sessions · ${B.ribbons} ribbons</small></span></span></div>`;
  if (training) {
    const b = B.bird(a.uid), dots = PAUSE_AT.map((at, i) => (a.answered.includes(i) ? '●' : a.t >= at + 2 ? '×' : a.t >= at ? '◉' : '○')).join(' ');
    const i = B.pauseOpen(a), open = i >= 0 && !a.answered.includes(i);
    html += `<div class="hwk-cust">${birdIconSVG(b?.kind, 34)}<span class="hwk-txt"><b>Your ${esc(b?.name.toLowerCase())} is singing</b><small>Pauses ${dots}</small>`
      + `<span class="hwk-pat"><span style="width:${Math.round(100 * a.t / SESSION_TICKS)}%"></span></span></span></div>`
      + `<button type="button" class="wm-go bird-sing${open ? ' on' : ''}" data-whistle="1"${open ? '' : ' disabled'}>${open ? 'Whistle back!' : 'Listen…'}</button>`;
  }
  html += `<div class="home-row"><span><b>Auto train</b><small>${game.autoGather ? 'On: starts the next session as one ends, and answers two pauses of three.' : 'Off: start each session and whistle back yourself.'}</small></span>`
    + `<button type="button" class="wm-go${game.autoGather ? ' on' : ''}" data-auto="1">${game.autoGather ? 'Turn off' : 'Turn on'}</button></div>`;
  if (!B.birds.length) return `${html}<div class="modal-hint">No birds yet: the Keeper tab has hand-reared fledglings.</div>`;
  const sunday = isContestDay(game);
  html += '<div class="hwk-queue">' + B.birds.map((b) => {
    const k = B.kindOf(b), food = game.inventory.count(k.feed), full = b.song >= k.maxSong;
    return `<div class="hwk-cust">${birdIconSVG(k.id, 34)}<span class="hwk-txt"><b>${esc(b.name)}${full ? ' <i>Full song</i>' : ''}</b>`
      + `<small>Song ${b.song}/${k.maxSong} · ${itemIconSVG(k.feed, 16)} ${formatNumber(food)} ${esc(getItem(k.feed).name.toLowerCase())}</small>`
      + `<span class="hwk-pat"><span style="width:${Math.round(100 * b.song / k.maxSong)}%"></span></span></span>`
      // (On contest Sunday each card's one button enters it, while it may still sing today.)
      + (sunday && !B.whyNotContest(b.uid) ? `<button type="button" class="wm-go" data-sing="${b.uid}">Sing</button>`
        : `<button type="button" class="wm-go" data-train="${b.uid}"${food && B.hooks.length ? '' : ' disabled'}>Train</button>`) + '</div>';
  }).join('') + '</div>';
  // Letting a bird go takes two taps: the first asks.
  html += `<div class="home-sub">Let a bird go to a friend at the corner to free its cage: ${B.birds.map((b) => `<button type="button" class="sgx-chip${ask === b.uid ? ' on' : ''}" data-rehome="${b.uid}">${ask === b.uid ? `Tap again: give away your ${esc(b.name.toLowerCase())}` : esc(b.name)}</button>`).join(' ')}</div>`;
  return html;
}
let ask = null;   // the bird whose "let go" is waiting for its second tap

function keeperHTML(game) {
  const B = game.songbirds, coins = game.inventory.count('coins'), room = B.birds.length < B.cages();
  return `<div class="modal-hint">Hand-reared fledglings, never caught. You can keep ${B.cages()} at your level (${room ? `${B.cages() - B.birds.length} cage${B.cages() - B.birds.length > 1 ? 's' : ''} free` : 'all full'}). You have ${formatNumber(coins)} coins.</div><div class="sgx-spots">`
    + SONGBIRDS.map((k) => {
      const locked = k.level > B.level, disabled = B.keeperLimit(k.id) > 0 ? '' : ' disabled';
      return `<div class="sgx-spot${locked ? ' locked' : ''}"><span class="sgx-spot-ic">${birdIconSVG(k.id, 30)}<span class="sgx-spot-lv">${locked ? '&#128274;' : ''}${k.level}</span></span>`
        + `<span class="sgx-spot-txt"><b>${esc(k.name)} <small>(${esc(k.local)})</small></b><small>${formatNumber(k.price)} coins · eats ${esc(getItem(k.feed).name.toLowerCase())} · song to ${k.maxSong}</small></span>`
        + `<span class="sgx-spot-btns buy-actions"><button type="button" class="wm-go" data-buy="${esc(k.id)}"${disabled}>Buy</button>`
        + `<button type="button" class="wm-go buy-custom" data-custom="${esc(k.id)}"${disabled}>Custom</button></span></div>`;
    }).join('') + '</div>';
}

function contestHTML(game) {
  const B = game.songbirds, sunday = isContestDay(game), n = contestIn(game);
  return `<div class="modal-hint">${sunday ? '<b>The singing contest is on today!</b> Tap Sing beside a bird on the Birds tab: each bird sings once a day.' : `The singing contest is on Sundays: every ${CONTEST_EVERY}th day of the island's calendar, ${n} day${n > 1 ? 's' : ''} from now.`}`
    + ' Your bird\'s song, its kind and a little luck set its place against the corner\'s regulars.</div>'
    + '<div class="sgx-spots">' + PRIZES.map((p, i) => `<div class="sgx-spot"><span class="sgx-spot-ic">${['🥇', '🥈', '🥉', '🎗️'][i]}</span><span class="sgx-spot-txt"><b>${p.place} place</b>`
      + `<small>${p.coins ? `${Math.round(p.coins * 100)}% of the bird's price in coins · ` : ''}${p.xp} sessions' XP${i < 3 ? ' · a ribbon' : ''}</small></span></div>`).join('') + '</div>'
    + `<div class="home-sub">Your ribbons: ${B.ribbons} (${B.wins} wins) · prize money ${formatNumber(B.prizes)} coins</div>`;
}

function perchedBirds(game,rack,body,tab){
  const B=game.songbirds,a=game.player.action;
  const training=a?.type==='songbird'&&a.t>0&&tab!=='keeper'&&B.bird(a.uid);
  const keeper=tab==='keeper'||!B.birds.length;
  const list=training?[training]:keeper?SONGBIRDS:B.birds;
  const entries=list.map(b=>{
    const k=keeper?b:B.kindOf(b);
    const row={name:keeper?k.name+' · '+k.local:b.name,key:keeper?k.id:b.uid,
      subject:{type:'songbird',id:k.id,state:'idle'},hint:k.examine};
    if(training){
      const i=a.contest?-1:B.pauseOpen(a);
      const open=i>=0&&!a.answered.includes(i);
      const cue=open?'pause':i>=0?'answer':'sing';
      row.subject.state=cue;
      row.hint=open?'Tap the bird to whistle back':i>=0?'Answered!':a.contest?'Singing for the judges':'Listen for a pause';
      row.label='Whistle back';
      row.tap=open;
      if(open)row.run=()=>body.querySelector('[data-whistle]')?.click();
      else row.label='';
    }else if(!keeper){
      row.hint=k.local+' · Song '+b.song+'/'+k.maxSong+' · '+k.examine;
      const original=body.querySelector('[data-train="'+b.uid+'"], [data-sing="'+b.uid+'"]');
      if(original&&!original.disabled){
        row.label=original.dataset.sing?'Sing in contest':'Train with '+getItem(k.feed).name;
        row.run=()=>original.click();
      }
    }
    return row;
  });
  rack(body,training?'session':tab,entries,null,{yaw:-.797,tilt:.156,after:training?'.bird-sing':null});
}

/** Open the bird corner window at a tab. */
export function openSongbirds(ui, tab = 'birds') {
  const game = ui.game;
  const rack=activityRack(game);
  let cur = tab;
  const render = (body) => {
    rack.remember();
    body.innerHTML = `<div class="sgx-chips home-tabs">${TABS.map((t) => `<button type="button" class="sgx-chip${t.id === cur ? ' on' : ''}" data-tab="${t.id}">${t.name}</button>`).join('')}</div>`
      + `<div class="home-body">${cur === 'keeper' ? keeperHTML(game) : cur === 'contest' ? contestHTML(game) : birdsHTML(game)}</div>`;
    if(game.camera?.view3d) perchedBirds(game,rack,body,cur);
    body.onclick = (ev) => {
      const b = ev.target.closest?.('button');
      if (!b || ui.modal?.kind !== 'songbirds') return;
      const d = b.dataset, B = game.songbirds;
      if (!d.rehome) ask = null;
      if (d.tab) cur = d.tab;
      else if (d.whistle) B.whistle();
      else if (d.auto) game.toggleAutoGather(!game.autoGather);
      else if (d.train) B.train(B.hooks[0], Number(d.train));
      else if (d.sing) B.enter(Number(d.sing));
      else if (d.custom) {
        ev.stopPropagation();
        const k = BIRD_BY_ID[d.custom];
        return openCustomPurchase(ui, b, {
          name: `${k.name} fledgling`, price: k.price,
          available: () => B.keeperLimit(k.id), buy: (n) => !!B.buy(k.id, n),
        });
      }
      else if (d.buy) { if (B.buy(d.buy)) cur = 'birds'; }
      else if (d.rehome) { const uid = Number(d.rehome); if (ask === uid) { B.rehome(uid); ask = null; } else ask = uid; }
      const sc = body.scrollTop; render(body); body.scrollTop = sc;
    };
  };
  ui.openModal('The bird corner', render);
  ui.modal.kind = 'songbirds';
}

/** Wire the bird corner window to the game (once, from UI.init). */
export function installSongbirdUI(ui) {
  if (typeof document === 'undefined' || ui._songbirdUI) return;
  ui._songbirdUI = true;
  ui.bus.on('songbirdopen', () => openSongbirds(ui));
  let queued = false;
  ui.bus.on('songbirds', (what) => {
    if (ui.modal?.kind !== 'songbirds') return;
    const draw = () => { queued = false; if (ui.modal?.kind === 'songbirds' && ui.el?.modalBody) { const b = ui.el.modalBody, sc = b.scrollTop; ui.modal.render(b); b.scrollTop = sc; } };
    if (what === 'pause' || what === 'answer') { draw(); return; }   // the Whistle button lights up at once
    if (queued) return;
    queued = true;
    setGameTimeout(draw, 150);
  });
}
