import { fieldForecast } from '../game/fieldweather.js';
import { hazeAt, syncWeatherChanges, visitWeatherSite } from '../game/weatherChanges.js';
import { WEATHER_SLOT_MS } from '../render/weather.js';
import { actorPortrait, catalogueNodeArt } from '../render/sprites.js';
import { openFieldWeather } from './fieldui.js';

const duration = ms => {
  const left = Math.max(0, Math.ceil(ms / 1000));
  return Math.floor(left / 60) + ':' + String(left % 60).padStart(2, '0');
};
const sky = f => f.wet === 2 ? 'Thunderstorm' : f.wet ? 'Rain' : f.damp ? 'After rain' : hazeAt(f) ? 'Haze' : 'Dry';
const hint = f => f.wet === 2 ? 'Watch for charged creatures and fallen timber.' :
  f.wet ? 'Search flooded canals and clear timber.' : f.damp ? 'Wet ground can reveal old pottery.' :
  hazeAt(f) ? 'Look under shelter for visiting fruit bats.' : 'The next shower may bring fish into the canals.';
const verbs = { fish: 'Go fishing', excavate: 'Excavate', woodcut: 'Clear path', dive: 'Dive in' };

function add(parent, tag, text) {
  const el = document.createElement(tag);
  if (text != null) el.textContent = text;
  parent.appendChild(el);
  return el;
}
function siteCard(list, entry, ui) {
  const { target, action, name, zone, note, mob } = entry;
  const row = add(list, 'article');
  const art = mob ? actorPortrait(target) : catalogueNodeArt(entry.key === 'timber' ? 'fallen_log' : target.objId);
  const image = add(row, 'img');
  image.src = art?.src || 'assets/icons/ui-day.webp';
  image.alt = '';
  if (art?.tint || target.def.tint) image.style.filter = art?.tint || target.def.tint;
  const detail = add(row, 'div');
  add(detail, 'strong', name);
  const info = add(detail, 'small');
  add(info, 'span', zone + (mob ? ' · Lv ' + target.def.level : ''));
  const left = add(info, 'time');
  add(detail, 'p', note);
  const go = add(row, 'button', verbs[action] || 'Challenge');
  go.type = 'button';
  go.setAttribute('aria-label', go.textContent + ' · ' + name + ' in ' + zone);
  go.onclick = () => {
    ui.closeModal();
    visitWeatherSite(ui.game, entry);
  };
  return ms => {
    left.textContent = duration(entry.expiry - ms);
    go.disabled = ms >= entry.expiry;
  };
}

export function installWeatherChanges(ui) {
  ui.game.bus.on('tick', () => ui.modal?.refreshWeather?.());
}

export function openWeatherChanges(ui) {
  const game = ui.game;
  syncWeatherChanges(game);
  ui.openModal('WeatherSG', body => {
    if (ui.modal.refreshWeather) return ui.modal.refreshWeather();
    body.replaceChildren();
    const root = add(body, 'section');
    root.className = 'wsg';
    const banner = add(root, 'header');
    const summary = add(banner, 'div');
    const weather = add(summary, 'strong');
    const tide = add(summary, 'small');
    const guide = add(banner, 'p');
    const next = add(root, 'div');
    next.className = 'wsg-next';
    add(root, 'h3', 'Open now');
    const list = add(root, 'div');
    list.className = 'wsg-list';
    const existing = add(root, 'button', 'Raincap trail & Sungei Buloh crossing');
    existing.type = 'button';
    existing.onclick = () => openFieldWeather(ui, () => openWeatherChanges(ui));
    let last, rows = [], lastFront;
    ui.modal.refreshWeather = () => {
      const ms = game.playMs, f = fieldForecast(ms);
      const entries = [...(game.weatherFront?.sites.values() || [])];
      const signature = [f.slot, f.tide.low, ...entries.map(e => e.key)].join('/');
      tide.textContent = (f.tide.low ? 'Low tide' : 'High tide') + ' · ' + duration(f.tide.inMs) + ' left';
      if (last !== signature || lastFront !== game.weatherFront) {
        last = signature;
        lastFront = game.weatherFront;
        weather.textContent = sky(f);
        banner.dataset.sky = f.wet ? 'wet' : hazeAt(f) ? 'haze' : 'dry';
        guide.textContent = hint(f);
        next.replaceChildren();
        for (let i = 1; i < 4; i++) {
          const slot = add(next, 'div');
          add(slot, 'b', sky(fieldForecast((f.slot + i) * WEATHER_SLOT_MS)));
          add(slot, 'time');
        }
        list.replaceChildren();
        rows = entries.map(e => siteCard(list, e, ui));
        if (!rows.length) add(list, 'p', 'No temporary sites right now. Low tide can reveal a sea cave, even on a dry day.');
      }
      for (const fn of rows) fn(ms);
      for (let i = 0; i < next.children.length; i++) {
        next.children[i].lastChild.textContent = 'In ' + duration((f.slot + 1 + i) * WEATHER_SLOT_MS - ms);
      }
    };
    ui.modal.refreshWeather();
  }, { back: () => ui.openPhone(), backLabel: 'Phone' });
}
