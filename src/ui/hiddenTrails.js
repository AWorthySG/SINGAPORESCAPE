import { TRAILS, TRAIL_SETS, trailArt } from '../data/hiddenTrails.js';
import { FIRST_TRAIL, TRAIL_BOOST, TRAIL_LIMIT, TRAIL_ODDS, TRAIL_XP,
  followTrail, helpVisitor, trailProgress, useTrailSet } from '../game/hiddenTrails.js';
import { getItem } from '../data/items.js';
import { trailAlbum, trailScene } from './trailScene.js';
import { itemIconSVG } from '../render/icons.js';

const label = skill => skill === 'mining' ? 'Mining' : 'Woodcutting';
const picture = (kind, id) => `<img class="ht-${kind}" src="${trailArt(kind, id)}" alt="">`;
const prize = (id, n) => `<span class="ht-prize">${itemIconSVG(id, 25)} ${n} × ${getItem(id).name}</span>`;

export function pendingTrails(game, skill) {
  const state = game.gathering?.trails;
  if (!state) return 0;
  let n = 0;
  for (const t of TRAIL_SETS[skill] || TRAILS) for (const guest of t.guests) n += state.guests[guest.id].pending;
  return n;
}

export function trailLink(game, skill) {
  const count = pendingTrails(game, skill);
  return `<button type="button" class="ht-link" data-trails="${skill}">${picture('find', TRAIL_SETS[skill][0].id)}
    <span><b>Hidden Trails</b><small>${count ? `${count} saved visit${count === 1 ? '' : 's'}` : 'Rare finds and secret places'}</small></span>
    <strong>Explore ›</strong></button>`;
}

export function trailNotice({ trail, guest, invitation }) {
  const art = invitation ? trailArt('guest', guest.id) : trailArt('find', trail.id);
  return `<img width="26" height="26" style="vertical-align:middle" alt="" src="${art}">
    <b>${invitation ? guest.name : trail.find}</b> · ${invitation ? 'Invitation' : 'Trail saved'} <button type="button" class="nl-act" data-act="trail:${guest.id}">Explore</button>`;
}

function placeCard(state, t) {
  const { found, pending, met } = trailProgress(state, t);
  const visitors = t.guests.map(g => {
    const r = state.guests[g.id];
    const known = r.helped > 0 || r.path !== null;
    const text = `${known ? picture('guest', g.id) : ''}<span><small>${g.when}</small>
      ${known ? g.name : r.pending ? 'Fresh tracks' : 'Undiscovered'}</span>`;
    if (!r.pending && known) return `<button type="button" class="ht-album" data-visit="${g.id}">${text}<b>View</b></button>`;
    if (!r.pending) return `<div>${text}</div>`;
    return `<button type="button" data-visit="${g.id}">${text}
      <b>${r.path !== null ? 'Resume' : 'Go'}${r.pending > 1 ? ` ×${r.pending}` : ''} ›</b></button>`;
  }).join('');
  return `<article class="ht-card ${pending ? 'ready' : ''}">
    <div class="ht-cover">${found ? picture('place', t.id) : ''}${picture('find', t.id)}
      <div><small>${t.find}</small><h3>${found ? t.place : 'Hidden location'}</h3></div>
      <span>${met}/2 met</span>
    </div>
    <div class="ht-meet">${visitors}</div>
  </article>`;
}

function setPanel(game, skill) {
  const set = TRAIL_SETS[skill], { boost } = game.gathering.trails.tracks[skill];
  const ready = set.every(t => game.inventory.has(t.item));
  const items = set.map(t => {
    const n = game.inventory.count(t.item);
    return `<span class="${n ? '' : 'missing'}">${itemIconSVG(t.item, 25)} ${t.itemName} ×${n}</span>`;
  }).join('');
  return `<section class="ht-set"><h3>${label(skill)} keepsakes</h3>
    <p>Use one of each from your bag for +${(TRAIL_XP - 1) * 100}% ${label(skill)} XP on your next ${TRAIL_BOOST} successful gathers.</p>
    <div>${items}</div>
    <button type="button" data-boost="${skill}" ${boost || !ready ? 'disabled' : ''}>
      ${boost ? `Bonus active · ${boost} left` : ready ? 'Use one set' : 'Collect all three to use a set'}</button></section>`;
}

function board(game, skill) {
  const state = game.gathering.trails, set = TRAIL_SETS[skill];
  const seen = TRAILS.map(t => trailProgress(state, t));
  const tabs = Object.keys(TRAIL_SETS).map(s => {
    const n = pendingTrails(game, s);
    return `<button type="button" aria-pressed="${s === skill}" data-tab="${s}">${label(s)}${n ? ` · ${n}` : ''}</button>`;
  }).join('');
  const started = set.some(t => trailProgress(state, t).found);
  return `<header class="ht-heading"><b>${seen.filter(p => p.found).length} / ${TRAILS.length} places</b>
    <span>${seen.reduce((n, p) => n + p.met, 0)} / ${TRAILS.length * 2} visitors met</span></header>
    <div class="ht-tabs">${tabs}</div>
    <p>${skill === 'mining' ? 'Mine rocks' : 'Chop trees'} to uncover trails. ${started
      ? 'Weather, light and tide at discovery decide who visits.'
      : `Your first find comes within ${FIRST_TRAIL} successful gathers.`} Auto works too. Visits never expire.</p>
    <div class="ht-cards">${set.map(t => placeCard(state, t)).join('')}</div>
    ${setPanel(game, skill)}
    <details><summary>How discoveries work</summary><p>Each successful gathering action has a 1 in ${TRAIL_ODDS} chance, even if you collect several items. After your first find in each skill, another is guaranteed within ${TRAIL_LIMIT} successful gathers. New places come first.</p>
    <p>After you help someone, their neighbour can invite you back while you walk in different conditions. Look for the time, tide or weather shown next to the missing visitor.</p></details>`;
}

function visitPage(state, t, guest, result) {
  const saved = state.guests[guest.id], index = t.guests.indexOf(guest);
  const tracking = !result && saved.pending && saved.path === null;
  const scene = picture('place', t.id) + (tracking ? t.pins.map(([x, y], i) =>
    `<button type="button" class="ht-pin" data-path="${i}" aria-label="${t.paths[i]}" style="left:${x}%;top:${y}%">${i + 1}</button>`
  ).join('') : picture('guest', guest.id));
  let content;
  if (tracking) {
    content = `<p>${t.intro}</p><div class="ht-clue"><b>Follow the clue</b> ${guest.clue}</div>
      <div class="ht-choices">${t.paths.map((path, i) =>
        `<button type="button" data-path="${i}">${i + 1} · ${path}</button>`).join('')}</div>
      <p>Pick the right spot for a second ${t.itemName}. Both routes lead to a visitor.</p>`;
  } else if (!result && !saved.pending) {
    content = `<h3>${guest.name}</h3><p>${t.intro}</p>
      <div class="ht-clue"><b>${t.paths[index]} · ${saved.helped} visit${saved.helped === 1 ? '' : 's'}</b>${guest.story}</div>
      <button type="button" class="ht-done" data-board>Back to Hidden Trails</button>`;
  } else if (!result) {
    const matched = saved.path === index;
    content = `<div class="ht-clue"><b>${matched ? 'You read the tracks!' : `A detour via the ${t.paths[saved.path].toLowerCase()}`}</b>
      ${prize(t.item, matched ? 2 : 1)}</div><h3>${guest.name}</h3><p>${guest.story}</p>
      <div class="ht-choices">${guest.actions.map(([act, id, n], i) =>
        `<button type="button" data-help="${i}"><b>${act}</b>${prize(id, n)}</button>`).join('')}</div>`;
  } else {
    content = `<div role="status"><h3>You helped the ${guest.name.toLowerCase()}</h3>
      <p>Added to your bag</p><div class="ht-winnings">${prize(t.item, result.keepsakes)}${prize(result.id, result.qty)}</div></div>
      <button type="button" class="ht-done" data-board>Back to Hidden Trails</button>`;
  }
  return `<div class="ht-loc"><b>${t.place}</b><span>${guest.when}</span></div>
    <div class="ht-scene ${index ? 'ht-' + t.cycle : ''}">${scene}</div>${content}`;
}

export function openTrails(ui, { skill, visit, back } = {}) {
  const game = ui.game, state = game.gathering.trails;
  let place, guest, result;
  function enter(id) {
    const t = TRAILS.find(t => t.guests.some(g => g.id === id));
    if (!t || !(state.guests[id].pending || state.guests[id].helped)) return;
    place = t;
    guest = t.guests.find(g => g.id === id);
    skill = t.skill;
    result = null;
  }
  if (visit) enter(visit);
  if (!Object.hasOwn(TRAIL_SETS, skill)) skill = pendingTrails(game, 'mining') > pendingTrails(game, 'woodcutting') ? 'mining' : 'woodcutting';

  function render(body) {
    const modal = ui.modal;
    const draw = () => {
      const html = place ? visitPage(state, place, guest, result) : board(game, skill);
      body.innerHTML = `<section class="ht-page" tabindex="-1">${html}</section>`;
      const page = body.firstElementChild;
      if (place) trailScene(game, page, place, guest, result);
      else trailAlbum(game, page, TRAIL_SETS[skill]);
      page.onclick = e => {
        const button = e.target.closest('button');
        if (!button || button.disabled || !page.contains(button) || modal !== ui.modal) return;
        const d = button.dataset;
        if (d.tab) skill = d.tab;
        else if (d.visit) enter(d.visit);
        else if (d.boost) useTrailSet(game, skill);
        else if (d.path != null) followTrail(game, guest.id, Number(d.path));
        else if (d.help != null) result = helpVisitor(game, place.id, guest.id, Number(d.help));
        else if (d.board != null) place = null;
        else return;
        const keep = !!d.boost;
        if (!keep) body.scrollTop = 0;
        draw();
        body.firstElementChild?.focus?.({ preventScroll: true });
      };
      ui.setModalBack(place ? () => { place = null; draw(); body.scrollTop = 0; } : returnToSource, place ? 'Hidden Trails' : '');
    };
    modal.syncTrails = () => { if (!place) draw(); };
    modal.syncTrailBoost = (s, left) => {
      if (place || skill !== s) return;
      const button = body.querySelector('[data-boost]');
      if (button) button.textContent = `Bonus active · ${left} left`;
    };
    draw();
  }
  const returnToSource = back && (() => { back(); ui.modal?.syncTrails?.(); });
  ui.openModal('Hidden Trails', render, { back: returnToSource });
}
