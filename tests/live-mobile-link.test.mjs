import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cloud } from '../src/game/cloud.js';
import { clickSecondFingerTaps } from '../src/engine/input.js';
import { connectLive } from '../src/ui/liveConnection.js';
import { LiveSignal, blendWindow, signalLabel, SIGNAL_STALE_MS } from '../src/ui/liveSignal.js';

test('an untagged pong can only complete one probe and cannot make an old frame fresh', () => {
  const signal = new LiveSignal();
  assert.equal(signal.fresh(100), false);
  signal.lastFrame = 100;
  assert.equal(signal.probe(110), true);
  assert.equal(signal.probe(120), false);
  assert.equal(signal.pong(150), true);
  assert.equal(signal.rtt, 40);
  assert.equal(signal.pong(500), false);
  assert.equal(signal.probe(2000), false);
  assert.equal(signal.probe(2110), true);
  assert.equal(signal.probe(5000), false);
  signal.pong(5100);
  assert.equal(signal.rtt, null);
  assert.ok(SIGNAL_STALE_MS < 800);
  assert.equal(signal.fresh(5100), false);
  assert.deepEqual(signalLabel({ state: 'live', rtt: 261 }).slice(0, 2), ['261 ms', 'lost']);
  assert.equal(signalLabel({ state: 'syncing', rtt: 10 })[0], 'Syncing');
});

test('jitter smoothing stays between snapshots and skips an interrupted stream', () => {
  assert.equal(blendWindow(50, 50), 50);
  assert.ok(blendWindow(3, 50) < 50);
  assert.equal(blendWindow(100, 100), 75);
  assert.equal(blendWindow(1200, 50), 0);
  assert.equal(blendWindow(50, 1000), 0);
});

test('the synthetic second-finger click fallback skips live combat and keeps menu taps', () => {
  const listeners = {}, clicks = [];
  clickSecondFingerTaps({ addEventListener(type, cb) { listeners[type] = cb; } });
  for (const css of ['.lb-stick', '.lb-skill', '.lb-field canvas', '.lb-help']) {
    const button = { isConnected: true, tagName: 'BUTTON', click: () => clicks.push(css),
      closest: selector => selector.includes(css) ? button : null };
    const e = { pointerId: 2, pointerType: 'touch', isPrimary: false, clientX: 17, clientY: 18, timeStamp: 100, target: button };
    listeners.pointerdown(e);
    listeners.pointerup({ ...e, timeStamp: 180 });
  }
  assert.deepEqual(clicks, ['.lb-help']);
});

test('a private seat resumes on its original protocol and never replays input after a handover', async t => {
  const sockets = [], requests = [], events = [], errors = [];
  let probes = 0;
  const step = () => new Promise(resolve => setImmediate(resolve));
  const code = 'ABCD2345';
  const globals = {
    window: new EventTarget(),
    document: Object.assign(new EventTarget(), { hidden: false }),
    fetch: async () => ({ ok: ++probes === 1, json: async () => ({ protocol: 3 }) }),
    WebSocket: class {
      static OPEN = 1;
      constructor(url) { this.url = url; this.readyState = 1; this.sent = []; sockets.push(this); }
      send(raw) { this.sent.push(JSON.parse(raw)); }
      close() { this.readyState = 3; this.onclose?.({ code: 1000 }); }
      receive(type, data) { this.onmessage({ data: JSON.stringify({ type, ...data }) }); }
    },
  };
  const service = cloud(), { account, api } = service;
  let connection;
  const saved = Object.getOwnPropertyDescriptors(globalThis);
  t.after(() => {
    connection?.close();
    Object.assign(service, { account, api });
    for (const k of Object.keys(globals)) {
      if (saved[k]) Object.defineProperty(globalThis, k, saved[k]);
      else delete globalThis[k];
    }
  });
  for (const [k, value] of Object.entries(globals)) Object.defineProperty(globalThis, k, { configurable: true, value });
  service.account = { token: 'test' };
  service.api = { async call(path, opts) {
    requests.push(opts);
    return { ok: true, data: { ticket: 'ticket-' + requests.length } };
  } };
  connection = connectLive({
    mode: 'join', code, cls: 'pistoler', format: '2v2', ranked: false,
    onLink: info => events.push(info.state), onError: err => errors.push(err),
    onMatch() {}, onWaiting() {}, onStatus() {}, onState() {},
  });
  await step();
  const room = { seat: 1, code, format: '2v2' };
  const frame = now => ({ now, state: { winner: null, fighters: [{}, {}, {}, {}] } });
  const action = { x: 1, y: 0, ax: 0, ay: 1, key: 'X' };
  sockets[0].receive('waiting', room);
  sockets[0].close();
  window.dispatchEvent(new Event('online'));
  await step();
  assert.equal(requests[0].body.mode, 'join');
  assert.equal(requests[1].body.mode, 'resume');
  assert.equal(requests[1].body.code, code);
  assert.ok(requests[1].timeoutMs < 12000);
  const ws = sockets[1];
  ws.receive('match', room);
  connection.send(action);
  assert.equal(ws.sent.some(m => m.type === 'input'), false);
  ws.receive('frame', frame(1000));
  connection.send(action);
  assert.equal(ws.sent.at(-1).key, 'X');
  document.hidden = true;
  document.dispatchEvent(new Event('visibilitychange'));
  assert.equal(ws.sent.at(-1).x, 0);
  assert.equal(ws.sent.at(-1).key, null);
  ws.receive('frame', frame(1100));
  document.hidden = false;
  document.dispatchEvent(new Event('visibilitychange'));
  connection.send(action);
  assert.equal(ws.sent.filter(m => m.key === 'X').length, 1);
  ws.receive('frame', frame(1150));
  ws.close();
  assert.equal(events.at(-1), 'reconnecting');
  connection.send(action);
  window.dispatchEvent(new Event('online'));
  await step();
  const resumed = sockets[2];
  assert.equal(probes, 1);
  assert.equal(resumed.url, ws.url);
  assert.equal(requests[2].body.mode, 'resume');
  resumed.receive('match', room);
  ws.receive('frame', frame(1500));
  assert.equal(events.at(-1), 'syncing');
  resumed.receive('frame', frame(1400));
  assert.equal(events.at(-1), 'live');
  assert.equal(resumed.sent.some(m => m.key || m.x || m.y), false);
  connection.send(action);
  assert.equal(resumed.sent.filter(m => m.key === 'X').length, 1);
  assert.deepEqual(errors, []);
});
