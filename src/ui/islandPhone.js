// One launcher for the new island activities. Each app also has a name
// in the search index so a newcomer can find "trading" or "classes".
import { fieldForecast } from '../game/fieldweather.js';
import { installNewcomer, openNewcomer } from './newcomer.js';
import { installBattleCoach, openBattleCoach } from './battleCoach.js';
import { installCommunity, openCommunity } from './community.js';
import { installKitchen, openKitchen } from './kitchen.js';
import { installPersonal, openPersonal } from './personal.js';
import { installResponse, openResponse } from './islandResponse.js';
import { installWeatherChanges, openWeatherChanges } from './weatherChanges.js';
import { installMrtStories, openMrtStories } from './mrtStories.js';
import { installTownProjects, openTownProjects } from './townProjects.js';

const groups = [
  ['Around town', [
    ['WhereGot', 'ui-compass', 'nearby places resources events local map', ui => ui.openLocalMap()],
    ['MyTransport', 'ui-mrt', 'MRT train stations encounters travel', openMrtStories],
    ['WeatherSG', 'ui-day', 'rain storms forecast tide caves fishing', openWeatherChanges],
    ['SnapSG', 'ui-photo', 'postcards photo camera share', () => document.getElementById('photo-btn')?.click()],
    ['Island News', 'ui-daily', 'world boss rescue events', openResponse, true],
    ['Projects', 'skill-construction', 'build together donate community districts merchant', openTownProjects],
    ['Pasar', 'item-coins', 'market trading buy sell equipment online listings', (ui, sync) =>
      ui.openFeature(import('./market.js'), m => m.openMarket(ui, sync, 'market'))],
    ['JobLobang', 'skill-crafting', 'crafting commissions jobs trade materials', (ui, sync) =>
      ui.openFeature(import('./market.js'), m => m.openMarket(ui, sync, 'jobs'))],
  ]],
  ['Play together', [
    ['KampongChat', 'ui-chat-log', 'friends messages players profiles privacy', ui => openCommunity(ui, 'friends'), true],
    ['Find party', 'ui-hover-friend', 'finder teams multiplayer boss', ui => openCommunity(ui, 'finder'), true],
    ['Mentors', 'ui-help', 'apprentice teach learn', ui => openCommunity(ui, 'mentor'), true],
    ['Makan', 'ui-hawker-stall', 'co-op shifts delivery hawker food orders', openKitchen, true],
    ['Shared island', 'ui-places', 'meet players online join code', ui => ui.openSharedPeople()],
    ['My party', 'ui-arena', 'boss raid battle combos', ui => ui.openSharedParty(), true],
    ['Trade', 'ui-collection_log', 'player exchange coins bag bank', ui => ui.openSharedTrade(), true],
    ['Guild', 'ui-bounty', 'invite members group', ui => ui.openSharedGuild(), true],
  ]],
  ['My character', [
    ['Start here', 'ui-gameplay', 'guide tutorial change class beginner', openNewcomer],
    ['MyStats', 'ui-report', 'combat stats bonuses buff effects', ui => ui.showPanelView('stats')],
    ['Battle coach', 'ui-attack', 'manual dodge parry combos death replay', openBattleCoach],
    ['Training', 'ui-life-skills', 'life skills training plan xp hunter', ui => ui.openTrainingPlan()],
    ['City home', 'ui-kampong-home', 'HDB condo furniture property aquarium visit', ui => openPersonal(ui, 'home')],
    ['Pets', 'ui-pets', 'breed evolve bond companion', ui => openPersonal(ui, 'pets')],
    ['Wardrobe', 'ui-perks', 'outfit clothes skins fashion weapon appearance', ui => openPersonal(ui, 'wardrobe')],
    ['Hawker stall', 'skill-hawkering', 'solo cooking recipes queue food', ui => ui.bus.emit('hawkeropen', 'stall')],
  ]],
];
function node(parent, tag, cls, label) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (label) n.textContent = label;
  parent.append(n);
  return n;
}

function activate(ui, app) {
  const [name, , , run, live] = app;
  const island = ui.game.sharedIsland;
  if (live && island.state !== 'online') {
    ui.openModal(name, body => {
      const box = node(body, 'div', 'sgphone-connect');
      const icon = node(box, 'img');
      icon.src = 'assets/icons/' + app[1] + '.webp';
      icon.alt = '';
      node(box, 'h3', '', 'Meet on a shared island');
      node(box, 'p', '', 'Choose a nickname and join Public or use a private code. Other players nearby can see your location, activity and class. Then reopen ' + name + ' from your phone.');
      node(box, 'button', '', 'Open Shared island').onclick = () => ui.openSharedPeople();
      body.replaceChildren(box);
    }, { back: ui.openPhone, backLabel: 'Phone' });
    return;
  }
  ui.closeModal();
  run(ui, island.sync);
}

function draw(ui, body) {
  if (ui.modal.phone) return;
  ui.modal.phone = true;
  const game = ui.game;
  const shell = node(body, 'div', 'sgphone');
  const top = node(shell, 'div', 'sgphone-head');
  const text = node(top, 'div');
  const place = node(text, 'strong', '', game.currentZoneName || 'Singapore');
  const now = node(text, 'small');
  const link = node(top, 'button', 'sgphone-status');
  link.onclick = () => ui.openSharedPeople();
  const search = node(shell, 'input', 'sgphone-search');
  search.type = 'search';
  search.placeholder = 'Find an app or activity';
  search.setAttribute('aria-label', search.placeholder);
  const sections = [];
  for (const [name, apps] of groups) {
    const section = node(shell, 'section');
    node(section, 'h3', '', name);
    const grid = node(section, 'div', 'sgphone-grid');
    const buttons = [];
    for (const app of apps) {
      const [label, key, terms] = app;
      const button = node(grid, 'button');
      const art = node(button, 'span');
      const img = node(art, 'img');
      img.src = 'assets/icons/' + key + '.webp';
      img.alt = '';
      node(button, 'b', '', label);
      button.onclick = () => activate(ui, app);
      buttons.push({ button, query: (label + ' ' + terms).toLowerCase() });
    }
    sections.push({ section, buttons });
  }
  const none = node(shell, 'p', '', 'No matches. Try “class”, “trading” or “party”.');
  none.hidden = true;
  search.oninput = () => {
    const terms = search.value.trim().toLowerCase().split(/\s+/);
    for (const { section, buttons } of sections) {
      for (const { button, query } of buttons) button.hidden = !terms.every(w => query.includes(w));
      section.hidden = buttons.every(({ button }) => button.hidden);
    }
    none.hidden = sections.some(s => !s.section.hidden);
  };
  function refresh() {
    place.textContent = game.currentZoneName || 'Singapore';
    const hour = Math.floor(game.gameHour() * 60);
    const weather = ['Clear', 'Rain', 'Storm'][fieldForecast(game.playMs).wet];
    now.textContent = Math.floor(hour / 60) + ':' + String(hour % 60).padStart(2, '0') + ' · ' + weather;
    const island = game.sharedIsland;
    link.textContent = island.state === 'online' ? island.population + ' on island' : 'Join island';
  }
  refresh();
  const timer = setInterval(refresh, 1400);
  ui.modal.leaveArena = () => clearInterval(timer);
  body.replaceChildren(shell);
}

export function installIslandPhone(ui) {
  const game = ui.game, island = game.sharedIsland;
  ui.openPhone = () => {
    if (!game.jobClass || game.pvpScene || ui.modal?.locked || game.photoMode || game.story?.scene || !game.player?.alive) return;
    if (ui.modal?.phone) { ui.closeModal(); return; }
    ui.openModal('Island phone', body => draw(ui, body));
  };
  const button = node(document.getElementById('minimap-panel'), 'button');
  button.type = 'button';
  button.id = 'sgphone-button';
  button.title = 'Island phone (Shift+U)';
  button.setAttribute('aria-label', 'Open Island phone');
  button.setAttribute('aria-keyshortcuts', 'Shift+U');
  button.innerHTML = '<svg viewBox="0 0 30 32" width="26" height="28" aria-hidden="true"><g transform="rotate(12 15 16)" stroke="#172e3b" stroke-width="2"><rect x="6" y="2" width="18" height="28" rx="4" fill="#fff2cf"/><rect x="8" y="5" width="14" height="19" rx="2" fill="#64d1b6"/><path d="M13 27h4" stroke-linecap="round"/><path d="M15 10v9m-4-4h8" stroke="#fff7dd" stroke-width="3"/></g><circle cx="24" cy="6" r="4.5" stroke="#172e3b" stroke-width="1.8" fill="#ff8568"/></svg>';
  button.onclick = ui.openPhone;
  installNewcomer(ui);
  installBattleCoach(ui);
  installPersonal(ui);
  installCommunity(ui, island);
  installKitchen(ui, island);
  installTownProjects(ui);
  installResponse(ui, island);
  installMrtStories(ui);
  installWeatherChanges(ui);
}
