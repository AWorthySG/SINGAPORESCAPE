// Use the server's clock for every changing job, cooldown and event boundary.
// A player can read the news anywhere, but joins rescue work at the station.
import { CALL_RADIUS, CALL_TARGET, JOBS, atResponse, responseClock } from '../arena/response.js';
import { MRT_FARE } from '../data/transport.js';

const apps = new WeakMap();
const art = { marina_bay: 'merlion', macritchie: 'mangrove_hydra', chinatown: 'canopy_lantern' };
const action = {
  marina_bay: ['Break the charge', 'Brace the sea wall', 'Haul in supplies', 'Feed the rescue crew'],
  macritchie: ['Hold off the Hydra', 'Mend the walkway', 'Recover lost packs', 'Make hot porridge'],
  chinatown: ['Guard the crowd', 'Secure the lanterns', 'Haul in water', 'Serve cool drinks'],
};
const format = ms => {
  const sec = Math.ceil(Math.max(0, ms) / 1000);
  return Math.floor(sec / 60) + ':' + String(sec % 60).padStart(2, '0');
};
const put = (node, text) => {
  if (node.textContent !== text) node.textContent = text;
};

function app(ui, island) {
  const game = ui.game;
  let snapshot, anchor, shell, timer, pending = 0, call = -1, nextWatch = 0, deferred;
  const active = () => shell?.isConnected && ui.modal?.kind === 'island-news';
  const now = () => snapshot ? snapshot.now + performance.now() - anchor : Date.now();
  const say = text => { if (active()) put(shell.querySelector('.ir-status'), text); };
  function end() {
    clearInterval(timer);
    if (timer) island.command({ op: 'response.close' });
    timer = null;
    shell = null;
    pending = 0;
  }
  function watch() {
    nextWatch = performance.now() + 4000;
    if (!island.command({ op: 'response.watch' })) say('Reconnect to the island to refresh the news.');
  }
  function draw() {
    if (!active()) return end();
    if (!snapshot) {
      if (performance.now() >= nextWatch) watch();
      return;
    }
    const { state, mine } = snapshot, current = now(), clock = responseClock(current);
    if (state.id !== clock.id) {
      snapshot = null;
      shell.querySelector('.ir-roles').hidden = true;
      say('Refreshing the next incident…');
      watch();
      return;
    }
    const q = s => shell.querySelector(s);
    const [region, station, name, intro] = clock.incident;
    const live = clock.active && !state.won;
    const near = atResponse(clock.incident, game.player);
    const cooling = Math.max(mine.ready, pending) - current;
    const next = responseClock(clock.next);
    const img = q('.ir-hero img');
    if (img.dataset.station !== station) {
      img.dataset.station = station;
      img.src = 'assets/creatures/boss-portraits/' + art[station] + '.webp';
    }
    q('.ir-hero').classList.toggle('ir-won', state.won);
    put(q('.ir-tag'), state.won ? 'Rescue complete' : live ? 'Live • ' + region : 'Call ended');
    put(q('h3'), name);
    put(q('.ir-clock'), (live ? 'Ends in ' : 'Next in ') + format((live ? clock.ends : clock.next) - current));
    put(q('.ir-story'), live ? intro : state.won ? 'The neighbours are safe. All contributors earned a bonus raid token.' : 'The rescue window closed. You keep your milestone tokens.');
    const bar = q('progress');
    if (bar.value !== Math.min(CALL_TARGET, state.total)) bar.value = state.total;
    put(q('.ir-progress'), state.total + ' / ' + CALL_TARGET + ' points · ' + state.players + (state.players === 1 ? ' helper' : ' helpers'));
    put(q('.ir-mine'), 'Your help · ' + mine.points + ' points · ' + (mine.paid + Number(state.won && mine.points > 0)) + ' raid tokens');
    put(q('.ir-focus'), live ? 'Priority · ' + JOBS[clock.focus][0] + ' · changes in ' + format(clock.change - current) :
      'Up next · ' + next.incident[2] + ' in ' + next.incident[0]);
    q('.ir-roles').hidden = !live;
    q('.ir-travel').hidden = !live || near;
    put(q('.ir-travel'), 'MRT to ' + region + ' · ' + MRT_FARE + ' coins');
    put(q('.ir-cue'), !live ? '' : !near ? 'Help within ' + CALL_RADIUS + ' tiles of the ' + (station === 'macritchie' ? 'MacRitchie' : region) + ' stop.' :
      cooling > 0 ? 'Next action in ' + (cooling / 1000).toFixed(1) + 's' : 'On site · choose a task');
    q('.ir-hint').hidden = !live;
    for (const [index, btn] of [...q('.ir-roles').children].entries()) {
      const bonus = state.last !== undefined && state.last !== index && current - state.at < 9000;
      const points = (index === clock.focus ? 24 : 12) + (bonus ? 6 : 0);
      btn.disabled = !live || !near || cooling > 0;
      btn.classList.toggle('ir-priority', index === clock.focus);
      put(btn.querySelector('b'), JOBS[index][0] + ' +' + points);
      put(btn.querySelector('span'), action[station][index]);
      put(btn.querySelector('small'), state.counts[index] + ' points');
    }
    if (pending > 0 && current >= pending) { pending = 0; watch(); }
  }

  function news(data) {
    if (!data) {
      if (active()) ui.closeModal();
      end();
      deferred = null;
      return;
    }
    if (data.alert) {
      if (call === data.id) return;
      call = data.id;
      if (active()) { watch(); return; }
      if (document.hidden || game.pvpScene || game.story?.scene || game.photoMode) { deferred = data; return; }
      game.msg('Island News · ' + data.alert + ' has begun. Open Island News on your phone to help.', 'level');
      return;
    }
    if (!active()) return;
    if (snapshot?.mine.id === data.mine.id && data.mine.points > snapshot.mine.points) {
      const points = data.mine.points - snapshot.mine.points;
      say('+' + points + ' points' + (data.mine.paid > snapshot.mine.paid ? ' · Raid token delivered to Trade' : ''));
    }
    pending = 0;
    snapshot = data;
    anchor = performance.now();
    draw();
  }
  island.listen('response', news);
  island.listen('notice', text => { if (active() && text) say(text); });
  game.bus.on('tick', () => {
    if (!deferred || document.hidden || game.pvpScene || game.story?.scene || game.photoMode) return;
    const data = deferred, c = responseClock(now());
    deferred = null;
    if (c.id === data.id && c.active) { call = -1; news(data); }
  });

  function open() {
    if (island.state !== 'online') { ui.openSharedPeople(); return; }
    if (active()) return;
    end();
    snapshot = null;
    deferred = null;
    ui.openModal('Island News', body => {
      ui.modal.kind = 'island-news';
      body.innerHTML = '<div class="ir-call">' +
        '<section class="ir-hero"><img width="86" height="86" alt=""><div><strong class="ir-tag"></strong><h3>Connecting…</h3><b class="ir-clock"></b></div></section>' +
        '<p class="ir-story"></p><div><strong class="ir-progress"></strong><progress max="' + CALL_TARGET + '" value="0" aria-label="Rescue progress"></progress></div>' +
        '<strong class="ir-focus"></strong><p class="ir-cue"></p><button type="button" class="ir-travel" hidden></button>' +
        '<div class="ir-roles" hidden></div><strong class="ir-mine"></strong><div class="ir-status" role="status"></div>' +
        '<small class="ir-hint" hidden>Priority tasks give double points. Switch tasks within 9 seconds of anyone’s action for 6 extra points.</small>' +
        '<small>Earn one raid token at 12, 100 and 250 personal points. Everyone who helps earns one more if the island reaches ' + CALL_TARGET + '. Collect them under Trade.</small>' +
        '<button type="button" class="ir-vault">View raid vault</button></div>';
      shell = body.firstElementChild;
      shell.querySelector('.ir-vault').onclick = () => ui.openSharedTrade();
      shell.querySelector('.ir-travel').onclick = () => {
        if (!snapshot) return;
        const clock = responseClock(now());
        if (!clock.active || clock.id !== snapshot.state.id || snapshot.state.won) return;
        if (!island.travel(clock.incident[1])) {
          say('Pause automatic play and finish any fight before riding. See the log for details.');
        } else {
          // A ride closes the map. Do not replace an encounter opened by the ride.
          setTimeout(() => {
            if (island.state === 'online' && !ui.modal && !game.pvpScene && atResponse(clock.incident, game.player)) open();
            else game.msg('Open Island News near the station to join the rescue.', 'system');
          }, 550);
        }
      };
      JOBS.forEach((job, role) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.innerHTML = '<img src="assets/icons/' + job[2] + '.webp" alt="" width="36" height="36"><b></b><span></span><small></small>';
        b.onclick = () => {
          if (!snapshot || b.disabled) return;
          if (game.player.action?.type === 'attack' || game.hasNpcAttacker() || !game.player.alive || game.pvpScene) {
            say('Leave combat to help the rescue crew.');
            return;
          }
          if (island.command({ op: 'response.act', role, id: snapshot.state.id })) {
            pending = now() + 4000;
            say('Helping…');
            draw();
          }
        };
        shell.querySelector('.ir-roles').append(b);
      });
    }, { back: () => ui.openPhone(), backLabel: 'Phone' });
    watch();
    timer = setInterval(draw, 250);
  }
  return open;
}
export function installResponse(ui, island = ui.game.sharedIsland) {
  if (!apps.has(ui)) apps.set(ui, app(ui, island));
}
export function openResponse(ui) {
  installResponse(ui);
  apps.get(ui)();
}
