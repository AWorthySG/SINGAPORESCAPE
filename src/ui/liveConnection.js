// A short-lived single-use pass is the only credential handed to the socket.
// Never send a save, account token, hit, timestamp or match result.
import { arenaCall } from '../game/arena.js';
import { createLiveMatch, advanceLiveMatch } from '../arena/liveCombat.js';
import { practiceInput } from '../arena/livePractice.js';
import { idleInput as idle, readLiveInput } from '../arena/liveInput.js';

const URL = 'wss://singaporescape-duels.jeremylimguanfong.workers.dev/v2';

function practice({ cls, rival, onMatch, onState }) {
  const state = createLiveMatch([cls, rival], Date.now());
  const controls = idle();
  let stopped = false, timer;
  function stop() {
    stopped = true;
    clearInterval(timer);
  }
  function frame() {
    if (stopped) return;
    const now = Date.now();
    advanceLiveMatch(state, [controls, practiceInput(state, 1, now)], now);
    // Match the socket path: interpolation needs independent snapshots.
    onState(structuredClone(state), now);
    if (state.winner !== null) stop();
  }
  queueMicrotask(() => {
    if (stopped) return;
    onMatch({ users: ['You', 'Computer'], code: '', seat: 0 });
    timer = setInterval(frame, 50);
    frame();
  });
  return {
    send(input) {
      if (!stopped) readLiveInput(controls, input, state, 0, Date.now());
    },
    leave: stop, close: stop,
  };
}

export function connectLive(options) {
  if (options.mode === 'practice') return practice(options);
  const { cls, mode, onWaiting, onMatch, onState, onError, onStatus } = options;
  let code = options.code, socket, controls = idle(), stopped = false, fighting = false;
  let retryTimer, connectTimer, tries = 0, lastMessage = 0, lastSend = 0;

  function stop(forfeit = false) {
    if (stopped) return;
    stopped = true;
    clearTimeout(retryTimer);
    clearTimeout(connectTimer);
    clearInterval(heartbeat);
    if (forfeit && socket?.readyState === WebSocket.OPEN) socket.send('{"type":"leave"}');
    socket?.close();
  }
  function fail(message) {
    if (stopped) return;
    stop();
    onError(message);
  }
  function send({ x, y, ax, ay, key }) {
    // Repeat held movement for loss detection, never repeat a key press.
    controls = { x, y, ax, ay, key: null };
    if (stopped || !fighting || socket?.readyState !== WebSocket.OPEN) return;
    socket.send(JSON.stringify({ ...controls, key, type: 'input' }));
    lastSend = performance.now();
  }
  function retry() {
    if (stopped) return;
    clearTimeout(connectTimer);
    socket = null;
    if (++tries > 4) return fail('Could not reach the live Arena. Check your connection and try again.');
    controls = idle();
    onStatus('Reconnecting to the Arena…');
    retryTimer = setTimeout(open, Math.min(1600, 300 * 2 ** (tries - 1)));
  }

  async function open() {
    if (stopped) return;
    const resume = code && (fighting || mode === 'create' || mode === 'resume');
    const request = { mode: resume ? 'resume' : mode, code, cls };
    let pass;
    try { pass = await arenaCall('liveTicket', request); }
    catch { return retry(); }
    if (stopped) return;
    if (!pass.ok) {
      if (pass.offline || pass.status >= 500) return retry();
      return fail(pass.error || 'Sign in to enter the live Arena.');
    }
    let ws;
    try { ws = new WebSocket(URL, ['awa-v2', pass.data.ticket]); }
    catch { return fail('Your browser could not open a live connection.'); }
    socket = ws;
    lastMessage = 0;
    connectTimer = setTimeout(() => {
      if (socket === ws && !stopped) { ws.close(); retry(); }
    }, 8500);
    ws.onmessage = e => {
      if (stopped || socket !== ws) return;
      clearTimeout(connectTimer);
      lastMessage = performance.now();
      let message;
      try { message = JSON.parse(e.data); } catch { return fail('The Arena returned an invalid message.'); }
      if (message.type === 'error') return fail(message.error);
      if (message.type === 'status') return onStatus(message.text);
      if (message.type === 'waiting' || message.type === 'match') {
        tries = 0;
        code = message.code;
        onStatus('');
        if (message.type === 'waiting') return onWaiting(message);
        if (!fighting) {
          fighting = true;
          onMatch(message);
        } else send(controls);
      } else if (message.type === 'frame' && fighting) {
        if (message.state.winner !== null) stop();
        onState(message.state, message.now);
      }
    };
    ws.onclose = event => {
      if (stopped || ws !== socket) return;
      if (event.code === 4002) return fail('This match is open in another tab.');
      retry();
    };
  }

  const heartbeat = setInterval(() => {
    if (socket?.readyState !== WebSocket.OPEN || stopped) return;
    const now = performance.now();
    if (lastMessage && now - lastMessage > 4900) { socket.close(); retry(); }
    else if (fighting && now - lastSend > 240) send(controls);
    else if (!fighting && now - lastSend > 1800) {
      socket.send('{"type":"ping"}');
      lastSend = now;
    }
  }, 150);
  void open();
  return { send, leave: () => stop(true), close: () => stop() };
}
