import { getItem } from '../data/items.js';
import { hasFieldRecord, RECORDS } from '../game/fieldrecords.js';
import { fieldForecast } from '../game/fieldweather.js';
import { itemIconSVG } from '../render/icons.js';

const number = (n) => n.toLocaleString('en-GB');
const esc = (value) => String(value).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const duration = (ms) => {
  const seconds = Math.ceil(ms / 1000);
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
};

function recordValue(game, id) {
  const r = game.fieldRecords;
  if (id === 'fishing') return r?.fish ? `${number(r.fish.qty)} × ${getItem(r.fish.id).name.replace(/^Raw /, '')}` : 'Land a catch to set a record.';
  if (id === 'agility') {
    const laps = Object.values(r?.laps || {}).sort((a, b) => a.zone.localeCompare(b.zone) || a.ms - b.ms);
    return laps.length ? laps.map(({ zone, ms }) => `${zone} · ${(ms / 1000).toFixed(1)}s`).join('\n') : 'Complete every obstacle in a course.';
  }
  return game.hawker?.bestStreak ? `${number(game.hawker.bestStreak)} customers served in a row` : 'Serve at your hawker stall to start a streak.';
}

export function recordsHTML(game, trophies = false) {
  const trophy = game.lifePlay?.showcase;
  return `<div class="field-list field-records">${trophy ? `<div class="field-card"><strong>Life skills · Trophy shelf</strong><p>${esc(trophy)}</p></div>` : ''}${RECORDS.map((record) => {
    const { id, icon, label } = record;
    const shown = game.fieldRecords?.display.includes(id);
    const toggle = trophies && hasFieldRecord(game, id)
      ? `<button type="button" data-field-record="${id}" aria-pressed="${!!shown}">${shown ? 'On display' : 'Display trophy'}</button>` : '';
    return `<div class="field-card"><div class="field-record-title">${itemIconSVG(icon, 26)}<strong>${label}</strong></div>
      <p>${esc(recordValue(game, id))}</p>${toggle}</div>`;
  }).join('')}</div>`;
}

export function openFieldRecords(ui) {
  ui.openModal('Personal records', (body) => {
    body.innerHTML = `<div class="field-panel">${recordsHTML(ui.game)}${ui.game.home?.owned ? '<div class="field-actions"><button type="button">Home trophy wall</button></div>' : ''}</div>`;
    body.querySelector('button')?.addEventListener('click', () => ui.game.bus.emit('homeopen', 'trophy'));
  });
  ui.modal.kind = 'field-records';
}

export function openFieldWeather(ui, back) {
  const game = ui.game;
  let root;
  ui.openModal('Weather and tides', (body) => {
    if (!root || !body.contains(root)) {
      root = document.createElement('div');
      root.className = 'field-panel field-list field-weather';
      root.innerHTML = `<section class="field-card"><strong>Island forecast</strong><p class="field-forecast"></p></section>
        <section class="field-card"><strong>Bukit Timah raincaps</strong><p class="field-rain"></p><button type="button">Show forest trail</button></section>
        <section class="field-card"><strong>Sungei Buloh crossing</strong><p class="field-tide"></p><button type="button">Show crossing</button></section>`;
      const [patch, tide] = root.querySelectorAll('button');
      const site = game.world.raincapPatch, route = game.world.tidalRoute;
      patch.disabled = !site; tide.disabled = !route;
      patch.onclick = () => ui.openWorldMap({ ...site, label: 'Bukit Timah raincap trail' }, { back: ui.rememberModal?.(patch) });
      tide.onclick = () => ui.openWorldMap({ ...route.start, label: 'Sungei Buloh tidal crossing' }, { back: ui.rememberModal?.(tide) });
      body.replaceChildren(root);
    }
    const f = fieldForecast(game.playMs);
    const weather = ['Dry', 'Rain', 'Storm'];
    root.querySelector('.field-forecast').textContent = `${weather[f.wet]} now · ${weather[f.next]} in ${duration(f.changeMs)}`;
    root.querySelector('.field-rain').textContent = f.damp ? (game.lastRaincapSlot === f.slot ? 'Picked for this shower' : 'Ready to forage')
      : f.wet ? 'Raincaps will appear after this rain' : 'Raincaps grow just after rain';
    root.querySelector('.field-tide').textContent = f.tide.low ? `Low tide · crossing open for ${duration(f.tide.inMs)}`
      : `High tide · opens in ${duration(f.tide.inMs)}`;
  }, { back });
  ui.modal.kind = 'field-weather';
}
