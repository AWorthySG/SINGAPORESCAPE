import { RAIL_CASES } from '../data/railCases.js';
import { MRT_FARE, MRT_STATION_ART, stationArtSrc } from '../data/transport.js';
import {
  CASE_COINS, atStop, claimLine, currentCase, inspectStop, nameStop, passport, railAlbum, selectCase, solveCase,
} from '../game/passport.js';
import { legalMrtDeparture } from '../game/travel.js';
import { playIconHTML } from '../render/icons.js';
import { loadTrackerSelection, objectiveRowHTML, saveTrackerSelection } from './hudease.js';
import { mapTravelWarning } from './terrainmap.js';
import { sportAt } from '../game/neighbourhoodGames.js';

function el(parent, tag, cls, text) {
  const node = document.createElement(tag);
  if (cls) node.className = 'ip-' + cls;
  if (text != null) node.textContent = text;
  parent.append(node);
  return node;
}
function button(parent, label, action, cls = '') {
  const b = el(parent, 'button', cls, label);
  b.type = 'button';
  b.onclick = action;
  return b;
}
function picture(parent, key, cls, station = false) {
  const img = el(parent, 'img', cls);
  img.alt = '';
  img.loading = 'lazy';
  img.src = station ? stationArtSrc(MRT_STATION_ART[key]) : 'assets/icons/' + key + '.webp';
  return img;
}
function meter(parent, value, max, label) {
  const bar = el(parent, 'progress');
  bar.max = max;
  bar.value = value;
  bar.setAttribute('aria-label', label);
}

export function casePrompt(c) {
  if (!c.stop) return 'Solve the mystery';
  if (!c.page.located) return 'Name stop ' + (c.page.step + 1);
  return 'Investigate ' + (c.station?.name || 'the station');
}

export function installPassport(ui) {
  const g = ui.game;
  ui.openPassport = () => openPassport(ui);
  ui.addPassportGoal = add => {
    const c = currentCase(g);
    if (!c || (!c.station && c.stop)) return;
    const text = casePrompt(c);
    add('rail:' + c.story.id, c.story.name, () => objectiveRowHTML({
      name: text, art: playIconHTML(c.story.art, 26), progress: c.page.step + '/' + c.story.stops.length,
    }), () => openPassport(ui, c.story.id), text);
  };
  // Do not interrupt an arrival story or automatic play with a second modal.
  g.bus.on('passenger-arrived', st => {
    const c = currentCase(g);
    if (c?.page.located && c.stop?.id === st.id)
      g.msg('A clue is waiting at ' + st.name + '. Open Island Passport to investigate.', 'system');
  });
}

// The same ticket is used for an album stamp and a case destination.
// Only the explicit Ride button spends coins. The map also offers walking.
function ticket(ui, root, station, back, investigate) {
  const g = ui.game;
  const target = { x: station.x, y: station.y, label: station.name + ' MRT', station };
  const returnTask = {
    label: 'Island Passport', detail: investigate ? 'Investigate ' + station.name : 'Station stamps',
    passport: true, resume(done) { back(); done(); },
  };
  const card = el(root, 'section', 'ticket');
  const top = el(card, 'div', 'top');
  picture(top, station.id, 'entrance', true);
  const info = el(top, 'div');
  el(info, 'small', '', station.codes.join(' · ') + (station.preview ? ' · Future stop' : ''));
  el(info, 'h3', '', station.name);
  el(info, 'span', 'muted', g.stationsFound.has(station.id) ? 'Stamped' : 'Stamp on arrival');
  el(card, 'p', '', station.blurb);
  const caution = mapTravelWarning(g, target);
  if (caution) el(card, 'p', 'warning', caution);
  const actions = el(card, 'div', 'actions');
  const note = el(card, 'div', 'note');
  note.setAttribute('role', 'status');
  if (atStop(g, station) && investigate) {
    button(actions, 'Collect evidence', investigate, 'main');
  } else if (g.player.x !== station.x || g.player.y !== station.y) {
    button(actions, 'Ride MRT · ' + MRT_FARE + ' coins', () => {
      if (!g.player.alive || g.waves?.active || g.pvpScene || g.arenaDuel ||
          !legalMrtDeparture(g.world, g.player.x, g.player.y)) {
        note.textContent = 'Return to the open island to take the MRT.';
      } else if (g.inventory.count('coins') < MRT_FARE) {
        note.textContent = 'You need ' + MRT_FARE + ' coins in your Bag. Try a walking route on the map.';
      } else if (ui.startMapTravel(target, true)) {
        ui.setSourceReturn(returnTask);
      } else {
        note.textContent = 'Unable to board. Leave combat or use the station gates.';
      }
    }, 'main');
  } else el(actions, 'b', '', 'You’re here');
  button(actions, 'Show on map', () => ui.openWorldMap(target, { back, returnTask }));
  const sport = sportAt(station.id);
  if (sport && ui.openGames) button(actions, sport.name, () => ui.openGames(sport.id, back));
}

// Choices are free. The code hint leaves the matching station visible,
// and a wrong guess never sends a character across the map.
function quiz(root, prompt, choices, correct, onCorrect, hint) {
  const box = el(root, 'section', 'quiz');
  el(box, 'h3', '', prompt);
  const status = el(box, 'div', 'note');
  status.setAttribute('role', 'status');
  choices.forEach((label, i) => {
    const b = button(box, label, () => {
      if (i === correct) { onCorrect(i); return; }
      status.textContent = hint ? 'That stop doesn’t fit. Try another or reveal the code.' : 'Take another look at the evidence below.';
      b.disabled = true;
    });
  });
  if (hint) button(box, 'Reveal station code', () => { status.textContent = 'Look for ' + hint + '.'; }, 'hint');
}

function casePage(ui, root, story, show) {
  const g = ui.game, book = passport(g);
  const done = book.solved.includes(story.id);
  const { step, located } = done ? { step: story.stops.length } : book.pages[story.id] || { step: 0 };
  const stop = story.stops[step];
  const head = el(root, 'section', 'cover');
  picture(head, story.art, 'seal');
  const info = el(head, 'div');
  el(info, 'small', '', done ? 'Case closed' : step + '/' + story.stops.length + ' clues · ' + CASE_COINS + ' coins');
  el(info, 'h3', '', story.name);
  el(info, 'p', '', story.intro);
  if (!done) meter(info, step, story.stops.length, 'Clues collected');
  const again = () => show(story.id);
  if (done) {
    const reward = el(root, 'div', 'reward');
    el(reward, 'h3', '', 'Solved · ' + CASE_COINS + ' coins earned');
    el(reward, 'p', '', story.ending);
    if (book.cover === story.id) el(reward, 'b', '', 'On your passport cover');
    else button(reward, 'Use as passport cover', () => {
      book.cover = story.id;
      g.saveSoon = true;
      show('cases');
    }, 'main');
  } else if (book.active !== story.id) {
    el(root, 'p', '', 'Identify three stops and visit each to gather evidence. Switching cases keeps your notes.');
    button(root, step || located ? 'Resume case' : 'Begin case', () => {
      if (!selectCase(g, story.id)) return;
      // Keep the player's other tracked objectives when swapping mysteries.
      const selected = new Set(ui._trkChoices ?? loadTrackerSelection());
      if (!selected.size) for (const row of ui._trkVisible || []) selected.add(row.id);
      for (const id of selected) if (id.startsWith('rail:')) selected.delete(id);
      selected.add('rail:' + story.id);
      ui._trkChoices = selected;
      saveTrackerSelection(selected);
      again();
    }, 'main');
  } else if (!stop) {
    quiz(root, story.question, story.choices, story.answer, i => {
      if (solveCase(g, story.id, i)) again();
    });
  } else if (located) {
    const station = g.world.station(stop.id);
    el(root, 'p', 'lead', atStop(g, station) ? 'You’re close enough to investigate.' :
      'Visit ' + station.name + ' and reopen your Passport to collect the clue.');
    ticket(ui, root, station, again, () => {
      if (!inspectStop(g, story.id, step)) { again(); return; }
      g.bus.emit('sfx', 'interact:withdraw');
      show(story.id, step);
    });
  } else {
    const choices = stop.choices.map(id => g.world.station(id));
    const code = g.world.station(stop.id).codes[0];
    el(root, 'p', 'lead', stop.clue);
    quiz(root, 'Which station fits? Guess for free.', choices.map(st => st.name + ' · ' + st.codes.join(' / ')),
      stop.choices.indexOf(stop.id), i => {
        if (nameStop(g, story.id, step, stop.choices[i])) again();
      }, code);
  }
  if (step) {
    el(root, 'h3', '', 'Evidence');
    for (let i = step - 1; i >= 0; i--) {
      const item = story.stops[i], row = el(root, 'article', 'evidence');
      picture(row, item.id, 'thumbnail', true);
      const text = el(row, 'div');
      el(text, 'b', '', (i + 1) + ' · ' + g.world.station(item.id).name);
      el(text, 'p', '', item.evidence);
    }
  }
  const nav = el(root, 'div', 'actions');
  button(nav, 'All cases', () => show('cases'));
  if (story.id === book.active) button(nav, 'Pause case', () => {
    selectCase(g, '');
    show('cases');
  });
}

function caseList(g, root, show) {
  const book = passport(g);
  el(root, 'p', '', 'Follow three clues, solve the case and earn ' + CASE_COINS + ' coins and a new cover. There’s no time limit.');
  const group = s => book.active === s.id ? 0 : book.pages[s.id] ? 1 : book.solved.includes(s.id) ? 3 : 2;
  for (const story of [...RAIL_CASES].sort((a, b) => group(a) - group(b))) {
    if (!story.stops.every(s => g.world.station(s.id)?.codes?.length)) continue;
    const row = button(root, '', () => show(story.id), 'case');
    const p = group(story);
    picture(row, story.art, 'illustration');
    const info = el(row, 'span');
    el(info, 'b', '', story.name);
    const status = p === 0 ? 'Continue · ' + casePrompt(currentCase(g)) :
      p === 1 ? 'Paused · ' + book.pages[story.id].step + '/3 clues' :
      p === 3 ? 'Solved · View cover' : story.intro;
    el(info, 'small', '', status);
    el(row, 'span', 'arrow', p === 3 ? '✓' : '›');
    if (p === 0) row.classList.add('ip-on');
  }
}

function lineList(g, root, lines, show) {
  el(root, 'p', '', 'Visit each station on a line to earn a Forager’s lamp. Interchanges stamp every connecting line. Future stops are playable.');
  for (const line of lines) {
    const row = button(root, '', () => show(line.id), 'line');
    const info = el(row, 'span');
    const heading = el(info, 'span', 'linehead');
    const badge = el(heading, 'b', 'badge', line.id);
    badge.style.background = line.colour;
    badge.style.color = line.text || 'white';
    el(heading, 'b', '', line.name);
    meter(info, line.have, line.stops.length, line.name);
    const label = g.passport.lines.includes(line.id) ? 'Claimed' : line.complete ? 'Claim' : line.have + '/' + line.stops.length;
    el(row, 'b', 'count', label);
    if (line.complete) row.classList.add('ip-on');
  }
}

function stamps(ui, root, line, show) {
  const g = ui.game;
  const head = el(root, 'div', 'top');
  el(head, 'h3', '', line.name + ' · ' + line.have + '/' + line.stops.length);
  button(head, 'All lines', () => show('stamps'));
  meter(root, line.have, line.stops.length, line.name);
  if (g.passport.lines.includes(line.id)) el(root, 'p', 'reward', 'Line complete · Forager’s lamp collected');
  else if (line.complete) button(root, 'Claim Forager’s lamp', () => {
    if (claimLine(g, line.id)) show(line.id);
  }, 'main');
  const detail = el(root, 'div');
  const filter = button(root, 'Only show missing stamps', () => {
    missing = !missing;
    filter.setAttribute('aria-pressed', String(missing));
    filter.textContent = missing ? 'Show all stations' : 'Only show missing stamps';
    detail.replaceChildren();
    populate();
  }, 'hint');
  filter.hidden = line.complete || !line.have;
  let missing = false;
  const grid = el(root, 'div', 'grid');
  function populate() {
    grid.replaceChildren();
    for (const station of line.stops) {
      const found = g.stationsFound.has(station.id);
      if (found && missing) continue;
      const stamp = button(grid, '', () => {
        detail.replaceChildren();
        ticket(ui, detail, station, () => show(line.id));
        detail.tabIndex = -1;
        detail.focus({ preventScroll: true });
        detail.scrollIntoView({ block: 'nearest' });
      }, 'stamp');
      if (found) stamp.classList.add('ip-earned');
      picture(stamp, station.id, 'print', true);
      el(stamp, 'b', '', station.name);
      el(stamp, 'small', '', (found ? '✓ ' : '') + station.codes.join(' · '));
      stamp.setAttribute('aria-label', station.name + (found ? ', stamped' : ', not visited') + (station.preview ? ', future stop' : ''));
    }
  }
  populate();
}

export function openPassport(ui, view, found) {
  const g = ui.game, book = passport(g);
  if (ui._sourceReturn?.passport) ui.setSourceReturn(null);
  const album = railAlbum(g);
  const selected = view || book.active || 'cases';
  const line = album.lines.find(l => l.id === selected);
  const story = album.all.length && RAIL_CASES.find(s => s.id === selected && s.stops.every(stop => g.world.station(stop.id)?.codes?.length));
  const show = (next, evidence) => {
    ui._trackerSoon?.();
    openPassport(ui, next, evidence);
  };
  const back = story ? () => show('cases') : line ? () => show('stamps') : ui.openPhone;
  ui.openModal('Island Passport', body => {
    if (ui.modal.passport) return;
    ui.modal.passport = true;
    const root = document.createElement('div');
    root.className = 'ip-book';
    body.replaceChildren(root);
    if (!album.all.length) {
      el(root, 'p', '', 'The station album and mysteries are available on the expanded Singapore map.');
      button(root, 'Station directory', () => ui.openTransport(null, () => show('stamps')));
      return;
    }
    if (story) {
      if (Number.isInteger(found) && story.stops[found]) {
        const note = el(root, 'div', 'reward');
        note.setAttribute('role', 'status');
        el(note, 'b', '', 'Clue ' + (found + 1) + ' collected');
        el(note, 'p', '', story.stops[found].evidence);
      }
      casePage(ui, root, story, show);
    } else if (line) stamps(ui, root, line, show);
    else {
      const cover = el(root, 'section', 'cover');
      picture(cover, RAIL_CASES.find(s => s.id === book.cover)?.art || 'item-brass_compass', 'seal');
      const text = el(cover, 'div');
      el(text, 'small', '', 'Singapore · ' + book.solved.length + '/' + RAIL_CASES.length + ' cases solved');
      el(text, 'h3', '', album.have + ' of ' + album.all.length + ' stamps');
      meter(text, album.have, album.all.length, 'Stations visited');
      const tabs = el(root, 'div', 'actions');
      const ready = album.lines.filter(l => l.complete && !book.lines.includes(l.id)).length;
      for (const [key, label] of [['cases', 'Mysteries'], ['stamps', 'Stamps' + (ready ? ' · ' + ready + ' ready' : '')]]) {
        button(tabs, label, () => show(key), 'tab').setAttribute('aria-pressed', String(selected === key));
      }
      if (selected === 'stamps') lineList(g, root, album.lines, show);
      else caseList(g, root, show);
    }
  }, { back, backLabel: story ? 'Mysteries' : line ? 'All lines' : 'Phone' });
  ui.el.modalBody.scrollTop = 0;
}
