// One class picker and one real-time board for online duels and local practice.
// Matchmaking never silently substitutes the practice opponent for a player.
import { PROFILES, VALID_CLASSES } from '../arena/rules.js';
import { CLASS_BY_ID } from '../data/classes.js';
import { heroArtSrc } from '../render/sprites.js';
import { skillIconSVG } from '../render/icons.js';
import { connectLive } from './liveConnection.js';
import { LIVE_MODES } from '../arena/liveCombat.js';
import { ROOM_CODE, duelLink, playerSeats, readInvitation } from '../arena/liveInvite.js';
import { BOT_DIFFICULTIES } from '../arena/livePractice.js';
import { AUTO_SKILL_SLOTS, autoSkipFor, setAutoSkip } from '../arena/liveAuto.js';
import { duelSkill } from './duelSkills.js';
import { readRankedChoice } from '../arena/liveRanked.js';
import { liveGuide, liveStatsText, manualControls, mountLiveBoard } from './liveBoard.js';

const classes = [...VALID_CLASSES].sort((a, b) => CLASS_BY_ID[a].name.localeCompare(CLASS_BY_ID[b].name));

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
    + '<strong></strong><span class="live-stats"></span><details><summary>Live skills</summary><div></div></details>';
  const select = card.querySelector('select');
  for (const id of classes) select.add(new Option(CLASS_BY_ID[id].name, id));
  select.value = picks[side];
  const guide = card.querySelector('details div');
  function preview() {
    const cls = picks[side] = select.value;
    const kit = PROFILES[cls];
    card.querySelector('img').src = heroArtSrc(cls);
    card.querySelector('strong').textContent = kit.role + ' · ' + kit.resource;
    card.querySelector('.live-stats').textContent = liveStatsText(cls);
    liveGuide(guide, cls);
    if (!rival) picks.onClass?.(cls);
  }
  select.addEventListener('change', preview);
  preview();
  return card;
}

// The three formats as cards, each with its rules in a line and a row of
// coloured dots for the sides (yours in mint).
const MODE_CARDS = {
  '1v1': { dots: ['mine', 'foe'], rules: 'One rival. Knock them out, or have more life when time runs out.' },
  '2v2': { dots: ['mine', 'mine', 'gap', 'foe', 'foe'], rules: 'You and an ally against two. At time-out, team life plus hawker points wins.' },
  ffa4: { dots: ['mine', 'foe', 'gold', 'lilac'], rules: 'Four fighters, each on their own. Last one standing, or the most life.' },
};

function modeCards(picks) {
  const group = el('div', 'live-modes');
  group.setAttribute('role', 'radiogroup');
  group.setAttribute('aria-label', 'Match');
  const cards = Object.entries(LIVE_MODES).map(([id, mode]) => {
    const card = el('button', 'live-mode');
    card.type = 'button';
    card.dataset.format = id;
    card.setAttribute('role', 'radio');
    const look = MODE_CARDS[id] || { dots: [], rules: '' };
    card.innerHTML = '<span class="live-dots" aria-hidden="true">'
      + look.dots.map(d => '<i data-side="' + d + '"></i>').join('') + '</span><b></b><small></small>';
    card.querySelector('b').textContent = mode.name;
    card.querySelector('small').textContent = look.rules;
    card.addEventListener('click', () => { picks.format = id; mark(); });
    group.append(card);
    return card;
  });
  function mark() {
    for (const card of cards) card.setAttribute('aria-checked', String(card.dataset.format === picks.format));
  }
  mark();
  return group;
}

// A row of cream pills for one setting; the chosen one is petrol.
function pills(picks, field, label, options) {
  const wrap = el('div', 'live-pills');
  wrap.setAttribute('role', 'radiogroup');
  wrap.setAttribute('aria-label', label);
  wrap.append(el('span', '', label));
  const buttons = options.map(([value, text]) => {
    const b = el('button', 'live-pill', text);
    b.type = 'button';
    b.setAttribute('role', 'radio');
    b.addEventListener('click', () => { picks[field] = value; mark(); });
    wrap.append(b);
    return [value, b];
  });
  function mark() { for (const [value, b] of buttons) b.setAttribute('aria-checked', String(value === picks[field])); }
  mark();
  return wrap;
}

// The window kit's mint switch: start every match with Auto fighting.
function autoSwitch(picks, practice) {
  const row = el('label', 'live-switch');
  const box = el('input');
  box.type = 'checkbox';
  box.setAttribute('role', 'switch');
  // A practice demonstration must never switch on live combat assistance.
  const choice = practice ? 'practiceAuto' : 'auto';
  box.checked = !!picks[choice];
  box.addEventListener('change', () => { picks[choice] = box.checked; });
  row.append(box, el('span', 'live-switch-track'), el('span', 'live-switch-text', 'Full Auto · movement and skills'));
  row.title = 'The computer fights for you until you press a skill or move. Switch it off any time on the match board.';
  return row;
}

// Which skills Auto may press for the class you fight as (kept on this
// device, per class, by liveAuto.js). The basic attack (Z) always stays on.
function autoSkills(picks) {
  const box = el('details', 'live-auto-skills');
  box.innerHTML = '<summary>Skills Auto may use</summary><div class="live-auto-list"></div>';
  const list = box.querySelector('div');
  const summary = box.querySelector('summary');
  function draw() {
    const cls = picks.cls, kit = PROFILES[cls], skip = autoSkipFor(cls);
    const keys = AUTO_SKILL_SLOTS.filter(key => kit[key] && !kit[key].passive);
    summary.textContent = 'Skills Auto may use' + (skip.size ? ' · ' + keys.filter(k => !skip.has(k)).length + ' of ' + keys.length : '');
    list.replaceChildren(...keys.map(key => {
      const row = el('label', 'live-switch live-auto-skill');
      const input = el('input');
      input.type = 'checkbox';
      input.setAttribute('role', 'switch');
      input.checked = !skip.has(key);
      input.addEventListener('change', () => { setAutoSkip(cls, key, !input.checked); draw(); });
      const name = key === 'G' ? 'Guard / Dodge' : duelSkill(cls, key)?.name || key;
      row.append(input, el('span', 'live-switch-track'), el('span', 'live-switch-text', key + ' · ' + name));
      return row;
    }));
  }
  picks.onClass = draw;
  draw();
  box.title = 'Switch a skill off to press it yourself. Auto still attacks with Z.';
  return box;
}

// Keep only the public room code, scoped to the current account and browser tab.
// The server checks membership before returning the seat or any match data.
function savedRoom(key) {
  try {
    const code = sessionStorage.getItem(key);
    return ROOM_CODE.test(code) ? code : '';
  } catch { return ''; }
}

function remember(key, code, remove = false) {
  if (!key || !ROOM_CODE.test(code)) return;
  try {
    if (!remove) sessionStorage.setItem(key, code);
    else if (savedRoom(key) === code) sessionStorage.removeItem(key);
  } catch { /* Storage is optional. Joining with a code still works. */ }
}

// `scene` (from arenaui.js) moves a starting match out of the Arena window
// onto its own battleground (pvpScene.js): open(info) travels there and
// closes the window, back(message) reopens the lobby after travelling home.
// Without it the board is drawn in the window, as before.
export function mountLiveLobby(box, { mobile, arena3D, matchCameraButton, thumbControls, tabs, picks, practice, account, signIn, redraw, message, look, scene, setInviteHandler, priority }) {
  picks.format = LIVE_MODES[picks.format] ? picks.format : '1v1';
  picks.difficulty = BOT_DIFFICULTIES.includes(picks.difficulty) ? picks.difficulty : 'normal';
  const storage = !practice && account?.token ? 'singaporescape:live:v2:' + account.username : '';
  // On the battleground these two point at the scene's own status line and
  // centre panel instead, so waiting cards and results show there.
  let status = el('p', 'arena-status live-status', message);
  status.setAttribute('role', 'status');
  let panel = el('div', 'ar-panel live-lobby');
  box.replaceChildren(status, panel);
  const saved = storage && savedRoom(storage);
  let session = null;
  let closed = false;
  let ladder = null;
  let stage = null;   // the battleground scene, once a match has moved there
  // Quick match is ranked or unranked by the ladder panel's switch (kept on
  // this device). Private duels are never rated; the server has the last word.
  const rankedOn = () => typeof picks.ranked === 'boolean' ? picks.ranked : readRankedChoice();

  function top() {
    const body = box.closest('#modal-body');
    if (body) body.scrollTop = 0;
  }

  function stop(forfeit = false) {
    const run = session;
    if (!run) return;
    session = null;
    clearInterval(run.waitTimer);
    run.board?.destroy();
    if (forfeit) run.connection?.leave();
    else run.connection?.close();
  }

  // Back to the lobby: in the window it redraws; from the battleground the
  // player travels home first and the Arena window opens again.
  function back(text = '') {
    if (!stage) { redraw(text); return; }
    const leaving = stage;
    stage = null;
    closed = true;
    stop();
    ladder?.destroy?.();
    ladder = null;
    leaving.close(() => scene.back(text));
  }

  // From the results: straight back to the world, the Arena window shut.
  function home() {
    if (!stage) { redraw(); return; }
    const leaving = stage;
    stage = null;
    closed = true;
    stop();
    ladder?.destroy?.();
    ladder = null;
    leaving.close();
  }

  function leave() {
    const run = session;
    if (!run) { if (stage) back(); return; }
    if (run.board && !practice && !window.confirm('Forfeit this duel? Your opponent will win.')) return;
    stop(true);
    remember(storage, run.code, true);
    back(run.board && !practice ? 'You forfeited the duel.' : '');
  }

  function waiting(run, room) {
    const quick = room.mode === 'quick';
    run.quick = quick;
    run.code = room.code;
    if (!quick) remember(storage, room.code);
    const card = el('div', 'ar-invite live-wait');
    const { size, joined, seat } = playerSeats(room);
    const guest = seat !== 0 || (room.seat == null && run.mode === 'join');
    const group = size > 2;
    const format = LIVE_MODES[room.format]?.name || '1 vs 1';
    const actions = el('div');
    const progress = el('div', 'live-seats');
    progress.setAttribute('aria-hidden', 'true');
    for (let i = 0; i < size; i++) {
      const seatIcon = el('span', i < joined ? 'filled' : '');
      if (!i) {
        const img = el('img');
        img.src = heroArtSrc(picks.cls);
        img.alt = '';
        seatIcon.append(img);
      } else seatIcon.textContent = i < joined ? '✓' : '+';
      progress.append(seatIcon);
    }
    const meta = el('p', 'live-wait-info', format + ' · ' + joined + ' of ' + size + ' joined');
    meta.setAttribute('role', 'status');
    const clock = el('time');
    run.waitAt ??= Date.now();
    clearInterval(run.waitTimer);
    const refresh = () => {
      const seconds = Math.max(0, Math.floor((Date.now() - run.waitAt) / 1000));
      clock.textContent = 'Waiting ' + Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0');
    };
    refresh();
    run.waitTimer = setInterval(refresh, 1000);
    card.append(el('h3', '', quick ? 'Finding players' : guest ? 'You’re in the room' : group ? 'Invite your friends' : 'Invite a friend'),
      progress, meta, clock);
    if (quick) {
      card.append(el('p', '', 'Searching for up to 3 minutes. The match starts when everyone is connected.'));
    } else {
      const code = el('strong', 'live-code', room.code);
      card.append(code, el('p', '', joined === size
        ? 'All seats claimed. Waiting for everyone to connect.'
        : 'Room open for 3 minutes from creation. The match starts when everyone connects.'));
      const link = duelLink(room.code);
      const copyText = async (value, trigger) => {
        try {
          await navigator.clipboard.writeText(value);
          if (trigger.isConnected) trigger.textContent = 'Copied';
        } catch {
          if (!trigger.isConnected) return;
          let field = card.querySelector('.live-copy');
          if (!field) {
            field = el('input', 'live-copy');
            field.readOnly = true;
            field.setAttribute('aria-label', 'Copy invitation');
            card.insertBefore(field, actions);
          }
          field.value = value;
          field.focus();
          field.select();
          status.textContent = 'Copy the selected invitation to share it.';
        }
      };
      if (link && joined < size) {
        const share = button(navigator.share ? 'Share invite' : 'Copy invite link', async () => {
          if (navigator.share) {
            try {
              await navigator.share({ title: 'A-Worthy Adventure', text: 'Join my ' + format + ' match in the Live Arena.', url: link });
              return;
            } catch (err) { if (err.name === 'AbortError' || !share.isConnected) return; }
          }
          await copyText(link, share);
        });
        const copy = button('Copy code', () => copyText(room.code, copy), true);
        actions.append(share, copy);
      }
    }
    actions.append(button(quick ? 'Cancel search' : guest ? 'Leave room' : 'Cancel room', leave, true));
    card.append(actions);
    status.textContent = '';
    panel.replaceChildren(card);
    stage?.showPanel(true);
  }

  // Travel to the battleground the first time a match starts. The scene
  // takes over the status line and the panel; the Arena window closes.
  function travel(room) {
    if (stage || !scene) return;
    stage = scene.open({ practice, format: room.format || picks.format, map: room.map || 'battleground', onLeave: leave });
    if (!stage?.host) { stage = null; return; }
    stage.status.textContent = status.textContent;
    status = stage.status;
    panel = stage.panel;
    scene.closeWindow?.();
  }

  function match(run, room) {
    clearInterval(run.waitTimer);
    if (Object.hasOwn(LIVE_MODES, room.format)) picks.format = room.format;
    status.textContent = '';
    run.quick = false;
    run.code = room.code;
    run.seat = room.seat;
    run.users = room.users;
    remember(storage, room.code);
    // A reconnected socket can announce the same match again. Keep one set
    // of controls, keyboard bindings and animation callbacks for this seat.
    if (run.board) return;
    travel(room);
    const host = el('div', 'live-board-host');
    if (stage) stage.mount(host);
    else {
      box.replaceChildren(status, host);
      top();
    }
    run.board = mountLiveBoard(host, {
      priority, mobile, arena3D, matchCameraButton, thumbControls,
      bindSkillHover: scene?.bindSkillHover, hideSkillHover: scene?.hideSkillHover,
      seat: room.seat, users: room.users, practice, onLeave: leave, auto: !!run.connection?.auto,
      onAuto: on => { if (session === run) run.connection?.setAuto(on); },
      send: (...args) => { if (session === run) run.connection?.send(...args); },
    });
  }

  function finish(run, state) {
    stage?.freeze();
    stop();
    remember(storage, run.code, true);
    const team = state.fighters[run.seat].team ?? run.seat;
    const draw = state.winner === -1, won = state.winner === team;
    const heading = draw ? 'Draw' : won ? 'Victory' : 'Defeat';
    const reason = state.reason || (state.now >= state.end ? 'time' : 'knockout');
    const explanation = {
      forfeit: won ? 'Your opponent forfeited.' : 'You forfeited.',
      disconnect: draw ? 'Both players disconnected.' : won
        ? 'Your opponent didn’t reconnect in time.' : 'You didn’t reconnect in time.',
      time: draw ? 'Time’s up. The scores are level.' : state.mode === '2v2'
        ? 'Time’s up. Team life plus hawker points decides it.' : 'Time’s up. The fighter with more life wins.',
      knockout: draw ? 'Double knockout' : 'Knockout',
    };
    const card = el('div', 'ar-invite live-result');
    const actions = el('div');
    card.setAttribute('role', 'status');
    card.append(el('h3', '', heading), el('p', '', explanation[reason] || reason));
    const score = el('ul', 'live-final');
    for (const index of state.ranking || [run.seat, 1 - run.seat]) {
      const fighter = state.fighters[index];
      const row = el('li');
      const art = el('img');
      art.alt = '';
      art.src = heroArtSrc(fighter.cls);
      const name = el('b', '', index === run.seat ? 'You' : run.users[index]);
      name.append(el('small', '', CLASS_BY_ID[fighter.cls].name));
      row.append(art, name, el('b', '', Math.ceil(fighter.hp) + ' HP'));
      score.append(row);
    }
    card.append(score);
    if (practice) actions.append(button('Practise again', () => start('practice')));
    else if (run.mode === 'create' || run.mode === 'join') actions.append(button('New private room', () => start('create')));
    else actions.append(button('Quick match', () => start('quick')));
    actions.append(button('Back to lobby', () => back(), true));
    if (stage) actions.append(button('Return to the world', home, true));
    card.append(actions);
    panel.replaceChildren(card);
    status.textContent = '';
    if (stage) { stage.showPanel(true); return; }
    box.replaceChildren(status, panel);
    tabs.hidden = false;
    top();
  }

  function start(mode, code = '') {
    if (closed || session) return;
    delete picks.invitation;
    const run = session = { mode, code, quick: mode === 'quick' };
    tabs.hidden = true;
    status.textContent = practice ? 'Starting practice…' : mode === 'resume' ? 'Reconnecting…' : 'Connecting…';
    panel.replaceChildren(button('Cancel', mode === 'resume' ? () => back() : leave, true));
    stage?.showPanel(true);
    top();
    // Ignore callbacks after a cancellation, a tab change or a second duel.
    function error(text) {
      if (session !== run) return;
      stop();
      back(text || 'Couldn’t connect to the Arena. Please try again.');
    }
    try {
      const connection = connectLive({
        mode, code, cls: picks.cls, rival: picks.rival, format: picks.format, difficulty: picks.difficulty,
        auto: !!(practice ? picks.practiceAuto : picks.auto),
        look, ranked: mode === 'quick' && rankedOn(),
        onLink: info => { if (session === run) run.board?.link(info); },
        onWaiting: room => { if (session === run) waiting(run, room); },
        onMatch: room => { if (session === run) match(run, room); },
        onStatus: text => { if (session === run) status.textContent = text; },
        onState(state, now) {
          if (session !== run || !run.board) return;
          stage?.awake();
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
    + (practice ? 'Practice against the computer' : 'Fight other players') + '</h3><b></b></div>';
  const headline = header.querySelector('b');
  const describe = () => {
    headline.textContent = 'Battleground · 5 minutes · '
      + (practice ? 'Practice, unrated' : rankedOn() ? 'Ranked quick match' : 'Unranked');
  };
  describe();
  const picksBox = el('div', 'ar-picks');
  picksBox.append(classPicker(picks, 'cls'));
  const guide = el('details', 'live-controls');
  guide.innerHTML = '<summary>How to move, aim and attack</summary>' + manualControls;
  const settings = el('div', 'live-settings');
  settings.append(modeCards(picks));
  const options = el('div', 'live-options');
  if (practice) options.append(pills(picks, 'difficulty', 'Computer', BOT_DIFFICULTIES.map(d => [d, d[0].toUpperCase() + d.slice(1)])));
  options.append(autoSwitch(picks, practice), autoSkills(picks));
  settings.append(options);
  panel.append(header, settings, el('p', 'arena-note', 'Lock starts on. Basic attacks repeat in range. Tap a skill to aim at the rival in the gold ring, or drag it to aim manually. Tap another rival to switch. '
    + 'Take cover behind HDB blocks and viaduct pillars, hold the hawker centre for points, and grab chicken rice, umbrellas and teh tarik. '
    + 'Player damage is cut by 90%, and in the last two minutes a ring closes on the hawker centre.'),
  guide, picksBox);
  if (practice) {
    picksBox.append(classPicker(picks, 'rival'));
    panel.append(button('Start practice', () => start('practice')));
  } else if (!account?.token) {
    panel.append(button('Sign in or create an account', signIn),
      el('p', 'arena-note', 'Sign in for a quick match or a private duel with a friend. Practice against the computer is available offline.'));
  } else {
    const form = el('form', 'live-private');
    form.innerHTML = '<h3>Private room</h3><input type="text" aria-label="Eight-character room code or invite link" placeholder="Code or invite link" '
      + 'maxlength="128" autocapitalize="characters" autocomplete="off" spellcheck="false" required>'
      + '<button class="arena-btn quiet" type="submit">Join</button><p role="alert"></p>';
    const field = form.querySelector('input');
    const warning = form.querySelector('p');
    form.insertBefore(button('Create room', () => start('create'), true), field);
    const hint = el('small', 'live-private-hint', 'Unranked. Joining uses the host’s match format.');
    form.append(hint);
    const heading = form.querySelector('h3');
    field.addEventListener('input', () => {
      warning.textContent = '';
      const code = readInvitation(field.value);
      if (code) field.value = code;
      if (picks.invitation !== code) {
        delete picks.invitation;
        form.classList.remove('invited');
        heading.textContent = 'Private room';
      }
    });
    form.addEventListener('submit', e => {
      e.preventDefault();
      const code = readInvitation(field.value);
      if (!code) {
        warning.textContent = 'Paste the invite link or enter its 8-character room code.';
        field.focus();
        return;
      }
      start(savedRoom(storage) === code ? 'resume' : 'join', code);
    });
    panel.append(button('Quick match', () => start('quick')), form);
    const offerInvite = code => {
      if (closed || session || !ROOM_CODE.test(code)) return false;
      picks.invitation = code;
      field.value = code;
      warning.textContent = '';
      heading.textContent = 'You’re invited';
      form.classList.add('invited');
      panel.insertBefore(form, header);
      panel.insertBefore(picksBox, header);
      top();
      return true;
    };
    if (picks.invitation) offerInvite(picks.invitation);
    setInviteHandler?.(offerInvite);
  }
  if (!practice) {
    // Ranked & Ladder: another module (src/ui/liveLadder.js) fills this
    // slot when it exists. It loads lazily and the lobby works without it.
    const slot = el('section', 'live-ladder-slot');
    slot.id = 'live-ladder-slot';
    slot.setAttribute('aria-label', 'Ranked and ladder');
    panel.append(slot);
    const ctx = { account, picks, signIn, format: picks.format, start: mode => start(mode), status: text => { status.textContent = text; },
      onRanked: on => { picks.ranked = on; describe(); } };
    import('./liveLadder.js').then(m => {
      if (!closed && slot.isConnected) ladder = m.mountLadderPanel?.(slot, ctx) || null;
    }).catch(() => {});
  }
  panel.append(el('p', 'arena-note', scene
    ? 'Move and attack in real time with equal starting life. Gear and levels stay out of the duel. The match takes you to its own battleground; your world waits, paused and safe, until you return.'
    : 'Move and attack in real time with equal starting life. Gear and levels stay out of the duel. Find a safe spot first because the world keeps running.'));
  if (storage) panel.append(el('p', 'arena-note', 'If you disconnect during a duel, reopen Live PvP and reconnect within 12 seconds.'));

  return () => {
    // The Arena window closing as the match moves to the battleground: the
    // scene owns the match now, so keep the connection and the lobby's state.
    if (stage) return;
    closed = true;
    ladder?.destroy?.();
    ladder = null;
    // Leave the public queue right away. Detach from a private room or
    // live match so the player can reconnect before the server deadline.
    stop(session?.quick);
  };
}
