// A short-lived single-use pass is the only credential handed to the socket.
// Never send a save, account token, hit, timestamp or match result.
import { arenaCall } from '../game/arena.js';
import { createLiveMatch, advanceLiveMatch } from '../arena/liveCombat.js';
import { practiceInput } from '../arena/livePractice.js';
import { createAutoPilot } from '../arena/liveAuto.js';
import { idleInput as idle, readLiveInput } from '../arena/liveInput.js';
import { detectLiveProtocol, liveRoute, normaliseLiveMatch, normaliseLiveState } from '../arena/liveProtocol.js';
import { sanitiseLook } from '../arena/liveLook.js';
import { readRankedChoice } from '../arena/liveRanked.js';
import { LiveSignal, RESUME_AFTER_MS } from './liveSignal.js';

// Keep each input message small: four decimals are plenty for a stick.
const short = n => Math.round(n * 1e4) / 1e4;

// The local player is seat 0. In 2v2 seat 2 is a computer ally with your
// class; every other seat is a computer rival with the chosen rival class.
function practice({ cls, rival, format = '1v1', map = 'battleground', difficulty = 'normal', auto = false, look, onMatch, onState }) {
  const size = format === '1v1' ? 2 : 4;
  const classes = Array.from({ length: size }, (_, i) => i === 0 || (format === '2v2' && i === 2) ? cls : rival);
  const state = createLiveMatch(classes, Date.now(), { mode: format, map });
  // Your RPG look shows on your fighter, as a room would send it.
  const mine = sanitiseLook(look);
  if (mine) state.fighters[0].look = mine;
  const users = classes.map((_, i) => i === 0 ? 'You' : format === '2v2' && i === 2 ? 'Ally (computer)'
    : size > 2 ? 'Computer ' + (format === '2v2' ? (i + 1) / 2 : i) : 'Computer');
  const controls = idle();
  const pilot = createAutoPilot({ seat: 0, seed: state.start % 2 ** 31, on: auto, cls });
  controls.auto = pilot.on;
  let stopped = false, timer;
  function stop() {
    stopped = true;
    clearInterval(timer);
  }
  function frame() {
    if (stopped) return;
    const now = Date.now();
    const inputs = state.fighters.map((f, i) => i === 0 ? pilot.next(state, now, controls)
      : practiceInput(state, i, now, { difficulty: f.team === state.fighters[0].team ? 'normal' : difficulty }));
    advanceLiveMatch(state, inputs, now);
    // Match the socket path: interpolation needs independent snapshots.
    onState(structuredClone(state), now);
    if (state.winner !== null) stop();
  }
  queueMicrotask(() => {
    if (stopped) return;
    onMatch({ users, code: '', seat: 0, format, map, protocol: 'local' });
    timer = setInterval(frame, 50);
    frame();
  });
  return {
    send(input) {
      if (stopped) return;
      pilot.touch(input, Date.now());
      readLiveInput(controls, { ...input, auto: pilot.on }, state, 0, Date.now());
    },
    setAuto(on) {
      pilot.set(on);
      controls.auto = pilot.on;
    },
    get auto() { return pilot.on; },
    leave: stop, close: stop,
  };
}

export function connectLive(options) {
  if (options.mode === 'practice') return practice(options);
  const { cls, mode, format = '1v1', onWaiting, onMatch, onState, onError, onStatus, onLink } = options;
  let code = options.code, socket, controls = idle(), stopped = false, fighting = false;
  let retryTimer, connectTimer, tries = 0, lastMessage = 0, lastSend = 0, route = null, warned = false;
  let seat = 0, latest = null, latestAt = 0, latestNow = 0, pilot = null, autoWanted = !!options.auto;
  let signal, linkState, retrying = false, roomRoute, autoTimer;
  const events = new AbortController();
  const visible = () => !globalThis.document?.hidden;
  const active = () => fighting && linkState === 'live' && visible() && signal.fresh(performance.now());
  function report(state, measured = false) {
    if (linkState === state && !measured) return;
    linkState = state;
    syncPilot();
    onLink?.({ state, rtt: signal?.rtt ?? null });
  }
  // Sent once per connection to a v3 room. Older rooms ignore the type;
  // anything over 256 characters would close the socket, so never send it.
  const look = sanitiseLook(options.look);
  const lookMessage = look && JSON.stringify({ type: 'look', look });
  // Ranked or unranked (the ladder panel's switch). The server decides
  // whether the match is actually rated.
  const ranked = typeof options.ranked === 'boolean' ? options.ranked : readRankedChoice();

  function stop(forfeit = false) {
    if (stopped) return;
    stopped = true;
    events.abort();
    clearTimeout(retryTimer);
    clearTimeout(connectTimer);
    clearInterval(heartbeat);
    clearInterval(autoTimer);
    if (forfeit && socket?.readyState === WebSocket.OPEN) socket.send('{"type":"leave"}');
    socket?.close();
  }
  function fail(message) {
    if (stopped) return;
    stop();
    onError(message);
  }
  function transmit(input) {
    if (stopped || !fighting || socket?.readyState !== WebSocket.OPEN) return;
    const { x, y, ax, ay, key } = input;
    const message = { type: 'input', x: short(x), y: short(y), ax: short(ax), ay: short(ay), key: key || null };
    if (!route?.legacy) message.auto = !!pilot?.on;
    socket.send(JSON.stringify(message));
    lastSend = performance.now();
  }
  // The server's clock, estimated from the last frame.
  const serverNow = () => latestNow + (performance.now() - latestAt);
  function send({ x, y, ax, ay, key }) {
    // Don't store a tap or a held stick while resuming. The first fresh
    // snapshot, not just a socket opening, returns control to the player.
    if (!active()) return;
    const released = (controls.x || controls.y) && !x && !y;
    // Repeat held movement for loss detection, never repeat a key press.
    controls = { x, y, ax, ay, key: null };
    // While Auto drives, only a real manual action (a press or the move
    // stick) is sent; it takes over for a moment. Aim alone is ignored.
    if (pilot?.on && !pilot.touch({ x, y, key }, serverNow()) && !released) return;
    transmit({ ...controls, key });
  }
  // Manual play and interrupted connections need no 20 Hz pilot timer.
  function drive() {
    if (!active() || !latest || latest.winner !== null || pilot.manual(serverNow())) return;
    transmit(pilot.next(latest, serverNow()));
  }
  function syncPilot() {
    if (!stopped && linkState === 'live' && pilot?.on) autoTimer ??= setInterval(drive, 50);
    else { clearInterval(autoTimer); autoTimer = null; }
  }
  function retry() {
    if (stopped || retrying) return;
    retrying = true;
    clearTimeout(connectTimer);
    const old = socket;
    socket = null;
    old?.close();
    if (++tries > 4) return fail('Could not reach the live Arena. Check your connection and try again.');
    controls = idle();
    if (fighting) report('reconnecting');
    if (!fighting || !onLink) onStatus('Reconnecting to the Arena…');
    else onStatus('');
    // A switch between Wi-Fi and mobile data can outlast all four quick
    // retries. Keep the seat code and wait for the browser's online event.
    const offline = globalThis.navigator?.onLine === false;
    retryTimer = setTimeout(open, offline ? 8000 : Math.min(1600, 300 * 2 ** (tries - 1)));
  }

  async function open() {
    if (stopped) return;
    retrying = false;
    // Once admitted, rejoin that room on its known protocol. A failed
    // discovery request during a handover mustn't redirect v3 to v2.
    route = roomRoute || liveRoute(await detectLiveProtocol(), format);
    if (stopped) return;
    if (route.downgraded && !warned) {
      warned = true;
      onStatus('The live server hasn’t been updated yet, so this is a classic 1 vs 1 duel.');
    }
    // A private host or invited guest keeps their seat even if the board
    // hasn't opened yet. A dropped Quick queue seat, however, is released.
    const resume = code && (fighting || mode === 'resume' || (roomRoute && mode !== 'quick'));
    const request = { mode: resume ? 'resume' : mode, code, cls, format: route.format };
    if (!route.legacy) request.ranked = ranked;
    let pass;
    try { pass = await arenaCall('liveTicket', request); }
    catch { return retry(); }
    if (stopped) return;
    if (!pass.ok) {
      if (pass.offline || pass.status >= 500) return retry();
      return fail(pass.error || 'Sign in to enter the live Arena.');
    }
    let ws;
    try { ws = new WebSocket(route.url, [route.protocol, pass.data.ticket]); }
    catch { return fail('Your browser could not open a live connection.'); }
    socket = ws;
    signal = new LiveSignal();
    lastMessage = 0;
    ws.onopen = () => {
      if (socket === ws && !stopped && !route.legacy && lookMessage && lookMessage.length <= 256) ws.send(lookMessage);
    };
    connectTimer = setTimeout(() => {
      if (socket === ws && !stopped) retry();
    }, fighting ? 3500 : 8500);
    ws.onmessage = e => {
      if (stopped || socket !== ws) return;
      lastMessage = performance.now();
      let message;
      try { message = JSON.parse(e.data); } catch { return fail('The Arena returned an invalid message.'); }
      if (message.type === 'error') return fail(message.error);
      if (message.type === 'pong') {
        if (signal.pong(lastMessage) && active()) report('live', true);
        return;
      }
      if (message.type === 'requeue' && !fighting) {
        // A closer-rated room is waiting: queue again and join it.
        socket = null;
        clearTimeout(connectTimer);
        code = null;
        ws.close();
        onStatus('Found a closer match…');
        return void open();
      }
      if (message.type === 'status') return onStatus(message.text);
      if (message.type === 'waiting' || message.type === 'match') {
        clearTimeout(connectTimer);
        roomRoute = route;
        code = message.code;
        if (!route.downgraded) onStatus('');
        if (message.type === 'waiting') {
          tries = 0;
          return onWaiting(normaliseLiveMatch(message, route));
        }
        if (!fighting) {
          fighting = true;
          seat = message.seat;
          pilot = createAutoPilot({ seat, seed: Math.floor(Math.random() * 2 ** 31), on: autoWanted, cls });
          onMatch(normaliseLiveMatch(message, route));
        }
        report('syncing');
        signal.lastFrame = lastMessage;
      } else if (message.type === 'frame' && fighting) {
        if (message.now < latestNow && message.state.winner === null) return;
        // The next packet can win the race against a throttled heartbeat
        // after unlocking a phone. Clear old presses before accepting it.
        if (!signal.fresh(lastMessage)) suspend();
        tries = 0;
        signal.lastFrame = lastMessage;
        latest = normaliseLiveState(message.state);
        latestNow = message.now;
        latestAt = performance.now();
        if (message.state.winner !== null) stop();
        else if (visible()) report('live');
        else return; // don't rebuild the hidden HUD, but always deliver results
        onState(message.state, message.now);
      }
    };
    ws.onclose = event => {
      if (stopped || ws !== socket) return;
      if (event.code === 4002) return fail('This match is open in another tab.');
      retry();
    };
  }

  function suspend() {
    if (!fighting || linkState !== 'live' || stopped) return;
    controls = idle();
    transmit(controls);
    signal.rtt = null;
    report('syncing');
  }
  function checkLink() {
    if (socket?.readyState !== WebSocket.OPEN || stopped) return;
    const now = performance.now();
    if (fighting && Number.isFinite(signal.lastFrame)) {
      // A pong or status message isn't a usable combat snapshot.
      if (now - signal.lastFrame >= RESUME_AFTER_MS) return retry();
      if (!signal.fresh(now) || !visible()) suspend();
      if (active() && now - lastSend > 240) transmit(controls);
    } else if (lastMessage && now - lastMessage > 4900) return retry();
    if (signal.probe(now)) {
      socket.send('{"type":"ping"}');
    }
  }
  function wake() {
    if (stopped) return;
    if (retrying && globalThis.navigator?.onLine !== false) {
      clearTimeout(retryTimer);
      void open();
    } else checkLink();
  }
  const heartbeat = setInterval(checkLink, 150);
  const listen = (target, event, fn) => target?.addEventListener?.(event, fn, { signal: events.signal });
  listen(globalThis.window, 'online', wake);
  listen(globalThis.window, 'offline', () => { if (socket) retry(); });
  listen(globalThis.window, 'pageshow', wake);
  listen(globalThis.window, 'pagehide', suspend);
  listen(globalThis.document, 'visibilitychange', () => visible() ? wake() : suspend());
  void open();
  return {
    send,
    setAuto(on) {
      autoWanted = !!on;
      pilot?.set(on);
      syncPilot();
      if (!on && active()) transmit(controls);
    },
    get auto() { return pilot ? pilot.on : autoWanted; },
    leave: () => stop(true), close: () => stop(),
  };
}
