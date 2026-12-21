import { MRT_FARE, MRT_STATION_ART, RAIL_BY_ID, stationArtSrc } from '../../data/transport.js';
import { atStop } from '../../game/passport.js';
import { legalMrtDeparture } from '../../game/travel.js';
import {
  MEDALS, SPORTS, cupTier, gameEntryIssue, medalName, medalTier, readScoreCode, recordGame, scoreCode, sportArt,
} from '../../game/neighbourhoodGames.js';
import { mapTravelWarning } from '../terrainmap.js';
import { playRound } from './round.js';
import * as badminton from './badminton.js';
import * as carrom from './carrom.js';
import * as dragonBoat from './dragonBoat.js';
import * as penalties from './penalties.js';

const games = { badminton, carrom, dragonBoat, penalties };
const modes = { venue: 'Medal round', practice: 'Practice', duel: 'Two players', challenge: 'Challenge' };
const find = id => SPORTS.find(s => s.id === id);
const newSeed = () => Math.floor(Math.random() * 4294967296);
const venueName = s => RAIL_BY_ID.get(s.station).name;

function node(root, type, cls, text) {
  const el = document.createElement(type);
  if (cls) el.className = 'ng-' + cls;
  if (text != null) el.textContent = text;
  root.append(el);
  return el;
}
function button(root, label, go, primary = false) {
  const b = node(root, 'button', '', label);
  b.type = 'button';
  if (primary) b.className = 'primary';
  b.onclick = go;
  return b;
}
function art(root, id) {
  const img = node(root, 'img', 'icon');
  img.src = sportArt(id);
  img.alt = '';
}
function screen(ui, title, back, draw) {
  ui.openModal(title, body => {
    if (ui.modal.gamesPage) return;
    ui.modal.gamesPage = true;
    const root = document.createElement('section');
    root.className = 'ng ng-hub';
    body.replaceChildren(root);
    draw(root);
  }, { back, backLabel: 'Previous menu' });
  ui.el.modalBody.scrollTop = 0;
}
function medalBar(parent, score) {
  const bar = node(parent, 'div', 'medals');
  for (const medal of MEDALS) {
    const pill = node(bar, 'span', '', (score >= medal.score ? '✓ ' : '') + medal.name + ' ' + medal.score);
    pill.dataset.won = score >= medal.score ? medal.name : '';
  }
}

function invitation(root, go) {
  const section = node(root, 'details', 'invite');
  node(section, 'summary', '', 'Play a friend’s challenge code');
  node(section, 'p', '', 'Enter their code to play the same setup. Friendly scores are self-reported and earn no medals.');
  const form = node(section, 'form', 'actions');
  const field = node(form, 'input');
  field.setAttribute('aria-label', 'Challenge code');
  field.placeholder = 'NG1-…';
  field.autocomplete = 'off';
  field.spellcheck = false;
  field.maxLength = 40;
  node(form, 'button', '', 'Preview').type = 'submit';
  const error = node(section, 'small');
  error.setAttribute('role', 'status');
  form.onsubmit = event => {
    event.preventDefault();
    const invite = readScoreCode(field.value);
    if (invite) go(find(invite.id), { ...invite, mode: 'challenge' });
    else error.textContent = 'Check the whole code, including the score and all three hyphens.';
  };
}

function share(root, sport, seed, score) {
  const section = node(root, 'details', 'invite');
  node(section, 'summary', '', 'Challenge a friend');
  node(section, 'p', '', 'Share this code yourself. Your friend can paste it into Games to try the same setup. It contains just the event, setup and score.');
  const row = node(section, 'div', 'actions');
  const field = node(row, 'input');
  field.setAttribute('aria-label', 'Your challenge code');
  field.value = scoreCode(sport, seed, score);
  field.readOnly = true;
  field.onfocus = () => field.select();
  const copy = button(row, 'Copy code', async () => {
    try {
      await navigator.clipboard.writeText(field.value);
      copy.textContent = 'Copied';
    } catch {
      field.focus();
      field.select();
      copy.textContent = 'Copy selected text';
    }
  }, true);
}

function cupPage(root, g, choose, ready) {
  const records = g.neighbourhoodGames || {};
  const rank = cupTier(g);
  const cup = node(root, 'div', 'banner');
  art(cup, 'cup');
  const text = node(cup, 'div');
  const score = s => records[s.id]?.venue?.best;
  const total = SPORTS.reduce((n,s) => n + (score(s) || 0), 0);
  node(text, 'small', '', 'Personal bests · ' + total + '/400');
  node(text, 'h3', '', (rank ? MEDALS[rank - 1].name + ' ' : '') + 'Neighbourhood Cup');
  const next = MEDALS[rank];
  node(text, 'p', '', next
    ? SPORTS.filter(s => score(s) >= next.score).length + '/4 at ' + next.name + ' · Earn ' + next.score + '+ in each event to unlock ' + next.finish + '.'
    : 'All three weapon finishes unlocked in Wardrobe.');
  node(root, 'p', '', 'Visit an MRT venue to win medals. Practise or take turns with a friend anywhere outside combat.');
  const venues = node(root, 'div', 'venues');
  for (const sport of SPORTS) {
    const st = g.world.station(sport.station);
    const here = atStop(g, st);
    const card = button(venues, '', () => choose(sport));
    card.className = 'ng-card';
    if (here) card.classList.add('ng-here');
    art(card, sport.id);
    const copy = node(card, 'span');
    node(copy, 'b', '', sport.name);
    node(copy, 'small', '', venueName(sport) + (here ? ' · Here' : ''));
    const best = score(sport);
    const badge = node(copy, 'span', 'record', best == null ? 'Choose event' : medalName(best) + ' · ' + best + '/100');
    badge.dataset.won = medalTier(best) ? medalName(best) : '';
  }
  invitation(root, ready);
  const rules = node(root, 'details', 'rewards');
  node(rules, 'summary', '', 'Medals, coins and weapon finishes');
  node(rules, 'p', '', 'Each medal pays once per venue. A high score earns every lower medal you missed. Your best at each venue counts towards the cup.');
  for (const m of MEDALS) {
    const row = node(rules, 'div', 'tier');
    const tag = node(row, 'b', '', m.name + ' · ' + m.score + '+');
    tag.dataset.won = m.name;
    node(row, 'span', '', m.coins + ' coins per event');
    node(row, 'small', '', 'All four · ' + m.finish);
  }
  node(rules, 'p', '', 'See your medals in City home and equip unlocked colours in Wardrobe. They change the look of your weapon only.');
}

function eventPage(ui, root, sport, ready, reopen) {
  const g = ui.game, st = g.world.station(sport.station);
  const record = g.neighbourhoodGames?.[sport.id];
  const here = atStop(g, st);
  const banner = node(root, 'div', 'banner');
  art(banner, sport.id);
  const text = node(banner, 'div');
  node(text, 'small', '', RAIL_BY_ID.get(sport.station).codes.join(' · ') + ' · ' + venueName(sport));
  node(text, 'h3', '', sport.name);
  node(text, 'p', '', sport.scene);
  node(root, 'p', '', games[sport.id].instructions);
  const board = node(root, 'div', 'board');
  node(board, 'b', '', 'Medal best ' + (record?.venue?.best ?? '–') + '/100 · Practice ' + (record?.practice?.best ?? '–') + '/100');
  medalBar(board, record?.venue?.best);
  const ticket = node(root, 'div', 'ticket');
  const entrance = node(ticket, 'img');
  entrance.alt = '';
  entrance.src = stationArtSrc(MRT_STATION_ART[sport.station]);
  const details = node(ticket, 'div');
  node(details, 'b', '', here ? 'You’re at the venue' : venueName(sport) + ' MRT');
  if (st && !here) {
    const warning = mapTravelWarning(g, st);
    node(details, 'small', '', warning || 'Find a route or ride directly.');
  } else node(details, 'small', '', st ? 'Free entry · Personal medals' : 'Medals require the expanded Singapore map.');
  const row = node(root, 'div', 'actions');
  const start = mode => ready(sport, { mode, seed: newSeed() });
  if (here) button(row, 'Enter medal round', () => start('venue'), true);
  else if (st) {
    const target = { x: st.x, y: st.y, label: st.name + ' MRT', station: st };
    const returnTask = { games: true, label: 'Neighbourhood Games', detail: sport.name, resume(done) { reopen(); done(); } };
    button(row, 'Ride MRT · ' + MRT_FARE + ' coins', () => {
      if (g.waves?.active || g.pvpScene || g.arenaDuel || !legalMrtDeparture(g.world, g.player.x, g.player.y)) {
        status.textContent = 'Return to the open island to travel.';
      } else if (g.inventory.count('coins') < MRT_FARE) {
        status.textContent = 'You need ' + MRT_FARE + ' coins in your Bag. Try a walking route instead.';
      } else if (ui.startMapTravel(target, true)) ui.setSourceReturn(returnTask);
      else status.textContent = 'Unable to board. Finish your fight or try the station gates.';
    }, true);
    button(row, 'Map', () => ui.openWorldMap(target, { back: reopen, returnTask }));
  }
  const status = node(root, 'div', 'warning');
  status.setAttribute('role', 'status');
  const play = node(root, 'div', 'actions');
  button(play, 'Practise', () => start('practice'));
  button(play, 'Two players', () => start('duel'));
  node(root, 'small', '', 'Two players take turns on this device. Each plays the same setup. Only medal rounds award coins.');
}

export function openGames(ui, id, back = ui.openPhone) {
  const g = ui.game;
  function home() {
    if (ui._sourceReturn?.games) ui.setSourceReturn(null);
    screen(ui, 'Neighbourhood Games', back, root => cupPage(root, g, event, ready));
  }
  function event(sport) {
    if (ui._sourceReturn?.games) ui.setSourceReturn(null);
    screen(ui, sport.name, home, root => eventPage(ui, root, sport, ready, () => event(sport)));
  }
  function ready(sport, match) {
    const { mode, first, target, seed } = match;
    const duel = mode === 'duel';
    const label = duel ? (first == null ? 'Player 1' : 'Player 2') : modes[mode];
    const leave = () => event(sport);
    screen(ui, sport.name, leave, root => {
      const head = node(root, 'div', 'banner');
      art(head, sport.id);
      const info = node(head, 'div');
      node(info, 'small', '', sport.name + ' · ' + venueName(sport));
      node(info, 'h3', '', duel && first != null ? 'Pass to Player 2' : label);
      if (duel) node(info, 'p', '', first == null ? 'Play one round each. The higher score wins.' : 'Player 1 scored ' + first + '/100. It’s your turn.');
      if (mode === 'challenge') node(info, 'p', '', 'Your friend scored ' + target + '/100. Try to beat it.');
      if (mode === 'practice') node(info, 'p', '', 'Play for a personal best. Medals and coins are reserved for venue rounds.');
      if (mode === 'venue') medalBar(root, g.neighbourhoodGames?.[sport.id]?.venue?.best);
      node(root, 'h3', '', 'How to play');
      node(root, 'p', '', games[sport.id].instructions);
      node(root, 'small', '', 'Local world play pauses during the round. Pause the game at any time to see the controls again.');
      const warn = node(root, 'div', 'warning', gameEntryIssue(g, sport, mode));
      warn.setAttribute('role', 'status');
      button(root, duel ? 'Start · ' + label : 'Start round', () => {
        const reason = gameEntryIssue(g, sport, mode);
        if (reason) { warn.textContent = reason; return; }
        playRound(ui, sport, games[sport.id], label, seed, (score, note) => {
          if (duel && first == null) return ready(sport, { ...match, first: score });
          if (mode === 'venue' || mode === 'practice') {
            const progress = recordGame(g, sport.id, mode, score);
            results(sport, match, score, note, progress);
          } else results(sport, match, score, note);
        }, leave);
      }, true);
    });
  }
  function results(sport, match, score, note, progress) {
    const { mode, seed } = match;
    const vs = mode === 'duel' ? match.first : match.target;
    const venue = mode === 'venue';
    screen(ui, 'Round complete', () => event(sport), root => {
      const head = node(root, 'div', 'banner');
      art(head, sport.id);
      const info = node(head, 'div');
      node(info, 'small', '', sport.name + ' · ' + modes[mode]);
      let verdict = score + '/100';
      if (vs != null) {
        if (mode === 'duel') verdict = (score === vs ? 'Draw' : score > vs ? 'Player 2 wins' : 'Player 1 wins') +
          ' · ' + vs + ' – ' + score;
        else verdict = (score === vs ? 'Draw' : score > vs ? 'You win' : 'Try again') + ' · ' + score + ' – ' + vs;
      } else if (venue && medalTier(score)) verdict += ' · ' + medalName(score);
      node(info, 'h3', '', verdict);
      node(info, 'p', '', (mode === 'duel' ? 'Player 2 · ' : '') + note);
      if (progress) {
        const { previous, best, coins, unlocked } = progress;
        node(root, 'h3', '', (previous == null ? 'First score' : score > previous ? 'New personal best' : 'Personal best') + ' · ' + best + '/100');
        if (venue) {
          medalBar(root, best);
          const next = MEDALS[medalTier(best)];
          if (coins) node(root, 'p', 'prize', '+' + coins + ' coins · ' + progress.won.map(m => m.name).join(' + ') + ' earned');
          for (const medal of unlocked) node(root, 'p', 'prize', medal.name + ' Cup · ' + medal.finish + ' unlocked in Wardrobe');
          if (next) node(root, 'p', '', 'Score ' + next.score + ' to earn ' + next.name + ' and ' + next.coins + ' more coins.');
          if (unlocked.length) button(root, 'Open Wardrobe', () => ui.openPersonal('wardrobe'));
        }
      } else if (vs == null) {
        node(root, 'p', 'warning', 'You left the event. This score was not recorded.');
      }
      const actions = node(root, 'div', 'actions');
      button(actions, mode === 'duel' ? 'Rematch' : 'Play again', () => ready(sport, {
        mode, seed: mode === 'challenge' ? seed : newSeed(), target: match.target,
      }), true);
      button(actions, 'All games', home);
      share(root, sport, seed, vs != null && mode === 'duel' ? Math.max(vs, score) : score);
    });
  }
  const sport = find(id);
  if (sport) event(sport);
  else home();
}
