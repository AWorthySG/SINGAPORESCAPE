// One class picker and one real-time board for online duels and local practice.
// Matchmaking never silently substitutes the practice opponent for a player.
import { MOVE_KEYS, PROFILES, VALID_CLASSES } from '../arena/rules.js';
import { liveSkillText } from '../arena/liveCombat.js';
import { CLASS_BY_ID } from '../data/classes.js';
import { heroArtSrc } from '../render/sprites.js';
import { abilityIconHTML, skillIconSVG } from '../render/icons.js';
import { duelSkill } from './duelSkills.js';
import { connectLive } from './liveConnection.js';
import { mountLiveBoard } from './liveBoard.js';

const classes = [...VALID_CLASSES].sort((a, b) => CLASS_BY_ID[a].name.localeCompare(CLASS_BY_ID[b].name));
const invite = /^[A-HJ-NP-Z2-9]{8}$/;

function el(tag, cls, text) {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (text) node.textContent = text;
  return node;
}

function button(text, click, quiet = false) {
  const b = el('button', quiet ? 'arena-btn quiet' : 'arena-btn', text);
  b.type = 'button';
  b.addEventListener('click', click);
  return b;
}

function classPicker(picks, side) {
  const rival = side === 'rival';
  const card = el('div', rival ? 'ar-pick ar-rival' : 'ar-pick');
  card.innerHTML = '<div class="ar-intro"><img width="74" height="74" alt=""><label>'
    + (rival ? 'Computer class' : 'Your class') + '<select></select></label></div>'
    + '<strong></strong><details><summary>Live skills</summary><div></div></details>';
  const select = card.querySelector('select');
  for (const id of classes) select.add(new Option(CLASS_BY_ID[id].name, id));
  select.value = picks[side];
  const guide = card.querySelector('details div');
  function preview() {
    const cls = picks[side] = select.value;
    const kit = PROFILES[cls];
    card.querySelector('img').src = heroArtSrc(cls);
    card.querySelector('strong').textContent = kit.role + ' · ' + kit.resource;
    guide.replaceChildren();
    for (const key of MOVE_KEYS) {
      const ab = duelSkill(cls, key);
      const row = el('div', 'ar-skill');
      const icon = el('span');
      icon.setAttribute('aria-hidden', 'true');
      icon.innerHTML = key === 'G' ? skillIconSVG('defence', 34) : abilityIconHTML(ab.id, 34);
      const description = el('p');
      description.append(el('b', '', ab.name + (kit[key].passive ? ' · Passive' : '')), liveSkillText(cls, key));
      row.append(icon, description);
      guide.appendChild(row);
    }
  }
  select.addEventListener('change', preview);
  preview();
  return card;
}

// Keep only the public room code, scoped to the current account and browser tab.
// The server checks membership before returning the seat or any match data.
function savedRoom(key) {
  try {
    const code = sessionStorage.getItem(key);
    return invite.test(code) ? code : '';
  } catch { return ''; }
}

function remember(key, code, remove = false) {
  if (!key || !invite.test(code)) return;
  try {
    if (!remove) sessionStorage.setItem(key, code);
    else if (savedRoom(key) === code) sessionStorage.removeItem(key);
  } catch { /* Storage is optional. Joining with a code still works. */ }
}

export function mountLiveLobby(box, { tabs, picks, practice, account, signIn, redraw, message }) {
  const storage = !practice && account?.token ? 'singaporescape:live:' + account.username : '';
  const status = el('p', 'arena-status live-status', message);
  status.setAttribute('role', 'status');
  const panel = el('div', 'ar-panel live-lobby');
  box.replaceChildren(status, panel);
  const saved = storage && savedRoom(storage);
  let session = null;
  let closed = false;

  function top() {
    const body = box.closest('#modal-body');
    if (body) body.scrollTop = 0;
  }

  function stop(forfeit = false) {
    const run = session;
    if (!run) return;
    session = null;
    run.board?.destroy();
    if (forfeit) run.connection?.leave();
    else run.connection?.close();
  }

  function leave() {
    const run = session;
    if (!run) return;
    if (run.board && !practice && !window.confirm('Forfeit this duel? Your opponent will win.')) return;
    stop(true);
    remember(storage, run.code, true);
    redraw(run.board && !practice ? 'You forfeited the duel.' : '');
  }

  function waiting(run, room) {
    const quick = room.mode === 'quick';
    run.quick = quick;
    run.code = room.code;
    if (!quick) remember(storage, room.code);
    const card = el('div', 'ar-invite');
    const guest = room.seat === 1 || (room.seat == null && run.mode === 'join');
    const actions = el('div');
    if (quick) {
      card.append(el('h3', '', 'Finding another player…'),
        el('p', '', 'Searching for up to 3 minutes. Your duel starts when another player joins.'));
    } else if (guest) {
      card.append(el('h3', '', 'Waiting for the host'),
        el('p', '', 'You’ve joined room ' + room.code + '. The duel starts when your friend reconnects.'));
    } else {
      card.append(el('h3', '', 'Invite a friend'),
        el('p', '', 'Share this code with a friend. They can enter it in Arena under Live PvP.'));
      const code = el('strong', 'live-code', room.code);
      card.append(code, el('p', '', 'Invites last 3 minutes. The duel starts when your friend joins.'));
      const copy = button('Copy code', async () => {
        try {
          await navigator.clipboard.writeText(room.code);
          if (copy.isConnected) copy.textContent = 'Copied';
        } catch {
          if (!copy.isConnected) return;
          window.getSelection()?.selectAllChildren(code);
          status.textContent = 'Copy the selected code to share it.';
        }
      });
      actions.append(copy);
    }
    actions.append(button(quick ? 'Cancel search' : 'Cancel room', leave, true));
    card.append(actions);
    status.textContent = '';
    panel.replaceChildren(card);
  }

  function match(run, room) {
    status.textContent = '';
    run.quick = false;
    run.code = room.code;
    run.seat = room.seat;
    run.users = room.users;
    remember(storage, room.code);
    // A reconnected socket can announce the same match again. Keep one set
    // of controls, keyboard bindings and animation callbacks for this seat.
    if (run.board) return;
    const host = el('div', 'live-board-host');
    box.replaceChildren(status, host);
    top();
    run.board = mountLiveBoard(host, {
      seat: room.seat, users: room.users, practice, onLeave: leave,
      send: (...args) => { if (session === run) run.connection?.send(...args); },
    });
  }

  function finish(run, state) {
    stop();
    remember(storage, run.code, true);
    const draw = state.winner === -1, won = state.winner === run.seat;
    const heading = draw ? 'Draw' : won ? 'Victory' : 'Defeat';
    const reason = state.reason || (state.now >= state.end ? 'time' : 'knockout');
    const explanation = {
      forfeit: won ? 'Your opponent forfeited.' : 'You forfeited.',
      disconnect: draw ? 'Both players disconnected.' : won
        ? 'Your opponent didn’t reconnect in time.' : 'You didn’t reconnect in time.',
      time: draw ? 'Time’s up. Both fighters have the same life left.' : 'Time’s up. The fighter with more life wins.',
      knockout: draw ? 'Double knockout' : 'Knockout',
    };
    const card = el('div', 'ar-invite live-result');
    const actions = el('div');
    card.setAttribute('role', 'status');
    card.append(el('h3', '', heading), el('p', '', explanation[reason] || reason));
    const score = el('ul', 'live-final');
    for (const index of [run.seat, 1 - run.seat]) {
      const fighter = state.fighters[index];
      const row = el('li');
      const art = el('img');
      art.alt = '';
      art.src = heroArtSrc(fighter.cls);
      const name = el('b', '', index === run.seat ? 'You' : run.users[index]);
      name.append(el('small', '', CLASS_BY_ID[fighter.cls].name));
      row.append(art, name, el('b', '', fighter.hp + ' HP'));
      score.append(row);
    }
    card.append(score);
    if (practice) actions.append(button('Practise again', () => start('practice')));
    else actions.append(button('Quick match', () => start('quick')));
    actions.append(button('Back to lobby', () => redraw(), true));
    card.append(actions);
    panel.replaceChildren(card);
    status.textContent = '';
    box.replaceChildren(status, panel);
    tabs.hidden = false;
    top();
  }

  function start(mode, code = '') {
    if (closed || session) return;
    const run = session = { mode, code, quick: mode === 'quick' };
    tabs.hidden = true;
    status.textContent = practice ? 'Starting practice…' : mode === 'resume' ? 'Reconnecting…' : 'Connecting…';
    panel.replaceChildren(button('Cancel', mode === 'resume' ? () => redraw() : leave, true));
    top();
    // Ignore callbacks after a cancellation, a tab change or a second duel.
    function error(text) {
      if (session !== run) return;
      stop();
      redraw(text || 'Couldn’t connect to the Arena. Please try again.');
    }
    try {
      const connection = connectLive({
        mode, code, cls: picks.cls, rival: picks.rival,
        onWaiting: room => { if (session === run) waiting(run, room); },
        onMatch: room => { if (session === run) match(run, room); },
        onStatus: text => { if (session === run) status.textContent = text; },
        onState(state, now) {
          if (session !== run || !run.board) return;
          run.board.update(state, now);
          if (state.winner != null) finish(run, state);
        },
        onError: error,
      });
      if (session === run) run.connection = connection;
      else connection.close();
    } catch { error(); }
  }

  if (saved) {
    const resume = el('div', 'live-resume');
    resume.append(button('Reconnect · ' + saved, () => start('resume', saved)),
      button('Dismiss', () => { remember(storage, saved, true); resume.remove(); }, true));
    panel.append(resume);
  }
  const header = el('div', 'ar-head live-head');
  header.innerHTML = '<span aria-hidden="true">' + skillIconSVG(practice ? 'defence' : 'attack', 38) + '</span><div><h3>'
    + (practice ? 'Practice against the computer' : 'Duel another player') + '</h3><b>1 vs 1 · 90 seconds · Unranked</b></div>';
  const picksBox = el('div', 'ar-picks');
  picksBox.append(classPicker(picks, 'cls'));
  panel.append(header, picksBox);
  if (practice) {
    picksBox.append(classPicker(picks, 'rival'));
    panel.append(button('Start practice', () => start('practice')));
  } else if (!account?.token) {
    panel.append(button('Sign in or create an account', signIn),
      el('p', 'arena-note', 'Sign in for a quick match or a private duel with a friend. Practice against the computer is available offline.'));
  } else {
    const form = el('form', 'live-private');
    form.innerHTML = '<h3>Private duel</h3><input type="text" aria-label="Eight-character room code" placeholder="8-character code" '
      + 'maxlength="12" autocapitalize="characters" autocomplete="off" spellcheck="false" required>'
      + '<button class="arena-btn quiet" type="submit">Join</button><p role="alert"></p>';
    const field = form.querySelector('input');
    const warning = form.querySelector('p');
    form.insertBefore(button('Create room', () => start('create'), true), field);
    field.addEventListener('input', () => { warning.textContent = ''; });
    form.addEventListener('submit', e => {
      e.preventDefault();
      const code = field.value.toUpperCase().replace(/[\s-]/g, '');
      if (!invite.test(code)) {
        warning.textContent = 'Enter all 8 letters and numbers from the invitation.';
        field.focus();
        return;
      }
      start(savedRoom(storage) === code ? 'resume' : 'join', code);
    });
    panel.append(button('Quick match', () => start('quick')), form);
  }
  panel.append(el('p', 'arena-note', 'Move and attack in real time with equal starting life. Gear and levels stay out of the duel. Find a safe spot first because the world keeps running.'));
  if (storage) panel.append(el('p', 'arena-note', 'If you disconnect during a duel, reopen Live PvP and reconnect within 12 seconds.'));

  return () => {
    closed = true;
    // Leave the public queue right away. Detach from a private room or
    // live match so the player can reconnect before the server deadline.
    stop(session?.quick);
  };
}
