// Cheaper sound in a fight (src/audio/sfx.js, regionMusic.js): each recipe is
// rendered once and replayed from its buffer through reused voices, the number
// of sounds at once is capped, and the echo rooms rest when nothing goes
// through them (and are left out on the low tier).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Sfx, lowAudioTier } from '../src/audio/sfx.js';
import { RegionMusic } from '../src/audio/regionMusic.js';
import { EventBus } from '../src/core/events.js';

// A pretend Web Audio, with an OfflineAudioContext whose renders finish when
// the test says so. Every node made is recorded with the context it was made in.
function fakeAudio({ memory, offline = true } = {}) {
  const made = [];
  const renders = [];
  const param = () => { const ev = []; return { ev, value: 0, setValueAtTime(v, t) { ev.push(['set', v, t]); this.value = v; }, linearRampToValueAtTime: (v, t) => ev.push(['lin', v, t]), exponentialRampToValueAtTime: (v, t) => ev.push(['exp', v, t]), setTargetAtTime(v, t) { ev.push(['target', v, t]); this.value = v; } }; };
  class Base {
    constructor(where) { this.where = where; this.destination = this._node('dest'); }
    _node(kind, extra = {}) {
      const n = { kind, where: this.where, gain: param(), frequency: param(), Q: param(), pan: param(), playbackRate: param(), out: [],
        connect(to) { this.out.push(to); return to; }, disconnect() { this.out.length = 0; },
        start(...a) { this.started = a; }, stop() {}, ...extra };
      made.push(n);
      return n;
    }
    createGain() { return this._node('gain'); }
    createOscillator() { return this._node('osc', { type: 'sine' }); }
    createBiquadFilter() { return this._node('filter', { type: '' }); }
    createStereoPanner() { return this._node('panner'); }
    createConvolver() { return this._node('convolver', { buffer: null }); }
    createBuffer(c, n) { const d = Array.from({ length: c }, () => new Float32Array(n)); return { length: n, numberOfChannels: c, getChannelData: (i) => d[i] }; }
    createBufferSource() { return this._node('source', { buffer: null }); }
  }
  class Ctx extends Base {
    constructor() { super('live'); this.currentTime = 0; this.sampleRate = 8000; this.state = 'running'; }
    resume() { return Promise.resolve(); }
  }
  class Offline extends Base {
    constructor(channels, length, sampleRate) {
      super('offline');
      Object.assign(this, { channels, length, sampleRate });
      this.nodes = [];
      renders.push(this);
    }
    _node(kind, extra) { const n = super._node(kind, extra); this.nodes?.push(n); return n; }
    startRendering() {
      // Each sample holds its own index, so a stretch handed on can be traced back.
      const data = Float32Array.from({ length: this.length }, (_, i) => i);
      return new Promise((resolve) => { this.finish = () => resolve({ length: this.length, offline: this, getChannelData: () => data }); });
    }
  }
  globalThis.window = { AudioContext: Ctx, ...(offline ? { OfflineAudioContext: Offline } : {}),
    ...(memory ? { navigator: { deviceMemory: memory, userAgent: 'Android Mobile' } } : {}) };
  const m = new Map();
  globalThis.localStorage = { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) };
  return { made, renders };
}
globalThis.setInterval = () => 0;   // keep the music and ambience timers from holding node open

function setup(opts) {
  const audio = fakeAudio(opts);
  const s = new Sfx(new EventBus());
  s.unlock();
  audio.made.length = 0;   // forget the fixed graph and the music's own nodes
  return { s, ...audio };
}
const live = (made) => made.filter((n) => n.where === 'live');
const synth = (nodes) => nodes.filter((n) => n.kind === 'osc' || n.kind === 'filter' || (n.kind === 'source' && !n.buffer?.offline));
const settle = () => new Promise((r) => setTimeout(r, 0));
async function rendered(renders) { for (const r of renders) r.finish?.(); await settle(); }

test('a sound plays live the first time, then from its buffer: one source into a reused voice', async () => {
  const { s, made, renders } = setup();
  s.play('atk:sword');
  assert.ok(synth(live(made)).length > 0, 'the first swing is made live, as before');
  assert.equal(renders.length, 1, 'and rendered once in the background');
  await rendered(renders);
  made.length = 0;
  s.ctx.currentTime = 1;
  s.play('atk:sword');
  const nodes = live(made);
  const sources = nodes.filter((n) => n.kind === 'source');
  assert.equal(sources.length, 1, 'one buffer source');
  assert.equal(synth(nodes).length, 0, 'no oscillators, filters or noise made');
  assert.ok(sources[0].buffer.offline === renders[0], 'it plays the rendered buffer');
  assert.equal(nodes.filter((n) => n.kind === 'gain').length, 1, 'a voice, made the first time one is needed');
  // Later swings make nothing but their source.
  made.length = 0;
  s.ctx.currentTime = 2;
  s.play('atk:sword');
  assert.deepEqual(live(made).map((n) => n.kind), ['source']);
  assert.equal(renders.length, 1, 'never rendered again');
  // The pitch nudge is now the playback rate, still within ±4.5%.
  const rate = made[0].playbackRate.value || 1;
  assert.ok(rate >= 0.955 && rate <= 1.045, String(rate));
  // The voice feeds the shared muffle, so the slider, mute and echo all still apply.
  const voice = made[0].out[0];
  assert.equal(voice.out[0], s.sfxIn);
  assert.equal(s.sfxIn.out[0], s.sfxGain);
  assert.equal(s.stats().fromBuffer, 2);
});

test('the render builds the same tones the live sound had, at its own level, unnudged', async () => {
  const { s, made, renders } = setup();
  s._random = () => 0.5;   // no pitch nudge
  s.play('level');
  const liveTones = live(made).filter((n) => n.kind === 'osc').map((o) => [o.type, o.frequency.ev[0][1]]);
  const offTones = renders[0].nodes.filter((n) => n.kind === 'osc').map((o) => [o.type, o.frequency.ev[0][1]]);
  assert.deepEqual(offTones, liveTones);
  assert.deepEqual(liveTones.map((t) => t[1]), [523, 659, 784]);
  // Levels: the envelope peaks match, and they feed the render's output.
  const peaks = (nodes) => nodes.filter((n) => n.kind === 'osc').map((o) => o.out[0].gain.ev.find((e) => e[0] === 'exp')[1]);
  assert.deepEqual(peaks(renders[0].nodes), peaks(live(made)));
  assert.ok(renders[0].nodes.filter((n) => n.kind === 'osc').every((o) => o.out[0].out[0] === renders[0].destination));
});

test('a recipe with noise renders a few takes and plays them in turn', async () => {
  const { s, made, renders } = setup();
  s.play('hit:beast');
  const [off] = renders;
  const noise = off.nodes.filter((n) => n.kind === 'source');
  assert.equal(noise.length, 3, 'three takes of its one noise burst');
  assert.equal(new Set(noise.map((n) => n.started[0])).size, 3, 'back to back in one buffer');
  await rendered(renders);
  const offsets = [];
  for (let i = 0; i < 4; i++) {
    made.length = 0;
    s.ctx.currentTime = 1 + i;
    s.play('hit:beast');
    offsets.push(live(made).find((n) => n.kind === 'source').started[1]);
  }
  assert.equal(new Set(offsets.slice(0, 3)).size, 3, 'each take in turn');
  assert.equal(offsets[3], offsets[0], 'then round again');
});

test('sounds that change from one to the next are kept apart: a kill combo, a hit after its swing', async () => {
  const { s, renders } = setup();
  for (let i = 0; i < 3; i++) { s.ctx.currentTime = i * 0.8; s.play('die'); }
  assert.equal(s.combo, 2);
  assert.equal(renders.length, 3, 'each step of the combo is its own sound');
  const pops = renders.map((r) => r.nodes.filter((n) => n.kind === 'osc').at(-1).frequency.ev[0][1]);
  assert.ok(pops[0] < pops[1] && pops[1] < pops[2], pops.join());
  await rendered(renders);
  // A hit on its own has its crack; on the same beat as a swing, just the thump.
  s.ctx.currentTime = 10; s.play('hit');
  s.ctx.currentTime = 12; s.play('atk:dagger'); s.play('hit');
  const hits = renders.slice(3).filter((r) => r.nodes.some((n) => n.kind === 'osc' && [170, 150, 190].includes(n.frequency.ev[0][1])));
  assert.equal(hits.length, 2);
  assert.notEqual(hits[0].nodes.filter((n) => n.kind === 'source').length, hits[1].nodes.filter((n) => n.kind === 'source').length);
});

test('in a page, first-time renders wait for a quiet moment and share one offline context', async () => {
  const { s, made, renders } = setup();
  const later = [];
  globalThis.document = {};
  globalThis.requestIdleCallback = (fn) => later.push(fn);
  try {
    s.ctx.currentTime = 1; s.play('atk:sword');
    s.ctx.currentTime = 2; s.play('hit:beast');
    s.ctx.currentTime = 3; s.play('level');
    assert.equal(renders.length, 0, 'nothing rendered in the frame that played them');
    assert.equal(later.length, 1, 'one quiet moment asked for');
    // Until then a repeat still plays, live as before.
    made.length = 0; s.ctx.currentTime = 4; s.play('level');
    assert.ok(live(made).some((n) => n.kind === 'osc'));
    later.shift()();
    assert.equal(renders.length, 1, 'all three made in one context');
    const tones = renders[0].nodes.filter((n) => n.kind === 'osc');
    assert.ok(tones.some((o) => o.frequency.ev[0][1] === 523 && o.started[0] > 0), 'the later ones after the first');
    await rendered(renders);
    // Each keeps its own buffer: its stretch of the render, back to back.
    const bufs = [...s._kept.values()].map((k) => k.buffer);
    assert.equal(bufs.length, 3);
    let from = 0;
    for (const b of bufs) {
      assert.ok(b && b.length > 0);
      assert.equal(b.getChannelData(0)[0], from, 'its own stretch');
      from += b.length;
    }
    assert.equal(from, renders[0].length, 'nothing lost between them');
    assert.equal(s.stats().rendered, 3);
    made.length = 0; s.ctx.currentTime = 6; s.play('level');
    const src = live(made).filter((n) => n.kind === 'source');
    assert.equal(src.length, 1);
    assert.equal(src[0].buffer, bufs[2], 'and plays from it');
  } finally {
    delete globalThis.document;
    delete globalThis.requestIdleCallback;
  }
});

test('a reused voice is only given a new level or pan when it changes', async () => {
  const { s, renders } = setup();
  s.play('atk:sword');
  await rendered(renders);
  for (let i = 1; i <= 3; i++) { s.ctx.currentTime = i; s.play('atk:sword'); }
  const voice = s._pool.centre[0];
  assert.equal(s._pool.centre.length, 1, 'one voice, reused');
  assert.equal(voice.gain.gain.ev.length, 1, 'its level set once');
  s.autoSource = () => true;
  s.ctx.currentTime = 4; s.play('atk:sword');
  assert.equal(voice.gain.gain.ev.length, 2, 'and again when it changes');
  assert.ok(Math.abs(voice.gain.gain.value - 0.8) < 1e-9);
  // Placed at the same spot twice: its panner leans that way once.
  s.listenerSource = (out) => Object.assign(out, { x: 50, y: 50, halfW: 12, zone: 'Bukit Timah', under: false });
  s.ctx.currentTime = 5; s.play('atk:sword', { x: 42, y: 50 });
  s.ctx.currentTime = 6; s.play('atk:sword', { x: 42, y: 50 });
  assert.equal(s._pool.placed.length, 1);
  assert.equal(s._pool.placed[0].panner.pan.ev.length, 1, 'its panner leant once');
  assert.ok(s._pool.placed[0].panner.pan.value < 0);
});

test('placed sounds pan and fade through their voice; auto battle sits lower; a crowd of voices falls back to live', async () => {
  const { s, made, renders } = setup();
  const ear = { x: 50, y: 50, halfW: 12, zone: 'Bukit Timah', under: false };
  s.listenerSource = (out) => Object.assign(out, ear);
  s.play('crit:metal');
  await rendered(renders);
  made.length = 0;
  s.ctx.currentTime = 1;
  s.play('crit:metal', { x: 42, y: 50 });
  const src = live(made).find((n) => n.kind === 'source');
  const voice = src.out[0];
  assert.equal(voice.out[0].kind, 'panner', 'a placed voice goes through a panner');
  assert.ok(voice.out[0].pan.value < 0, 'leans left');
  assert.ok(voice.gain.value < 1, 'and is quieter for the distance');
  // Routine sounds are a little lower on auto battle, on their voice.
  s.play('atk:sword');
  await rendered(renders);
  s.autoSource = () => true;
  made.length = 0; s.ctx.currentTime = 2; s.play('atk:sword');
  assert.ok(Math.abs(live(made).find((n) => n.kind === 'source').out[0].gain.value - 0.8) < 1e-9);
  // Every centred voice busy: the next sound is made live rather than cut.
  while (s._pool.centre.length < 12) s._pool.centre.push({ gain: null, panner: null, until: 99 });
  for (const v of s._pool.centre) v.until = 99;
  made.length = 0; s.ctx.currentTime = 3; s.play('atk:sword');
  assert.ok(live(made).some((n) => n.kind === 'osc'));
});

test('no more than a few of one kind, nor too many at once; the payoffs still sound', () => {
  const { s, made } = setup({ offline: false });
  const count = () => live(made).filter((n) => n.kind === 'osc').length;
  // Clicks are allowed every 0.03s but ring for 0.15s: a fifth at once is one too many.
  for (let i = 0; i < 4; i++) { s.ctx.currentTime = i * 0.03; s.play('click'); }
  assert.equal(count(), 4);
  s.ctx.currentTime = 0.12; s.play('click');
  assert.equal(count(), 4, 'the fifth click waits');
  // Fill the mix with different sounds, then a payoff.
  made.length = 0;
  s.ctx.currentTime = 5;
  const kinds = ['interact:bank', 'interact:shop', 'interact:talk', 'travel:mrt', 'ability:guard', 'ability:dodge', 'ability:ultimate',
    'ability:boss', 'ability:windup', 'ability:faith', 'ability:interrupt', 'ability:ready', 'ability:bless', 'hurt:melee', 'eat', 'travel:ferry'];
  const heard = kinds.filter((k) => { const before = made.length; s.play(k); return made.length > before; });
  assert.ok(heard.length <= 14, `at most fourteen at once (${heard.length})`);
  assert.ok(heard.length < kinds.length, 'the rest wait');
  const before = made.length;
  s.play('dropepic');
  assert.ok(made.length > before, 'an epic drop always sounds');
});

test('the echo is connected while sounds play and rests once they have died away', () => {
  const { s } = setup();
  assert.ok(s.reverb, 'built on unlock');
  assert.equal(s.wetSend.out.length, 0, 'resting until something plays');
  s.play('hit');
  assert.deepEqual(s.wetSend.out, [s.reverb], 'connected for the sound');
  s.ctx.currentTime = 1; s._echoTick(1);
  assert.equal(s.wetSend.out.length, 1, 'still ringing');
  s.ctx.currentTime = 4; s._echoTick(4);
  assert.equal(s.wetSend.out.length, 0, 'disconnected after the tail');
  s.play('hit');
  assert.deepEqual(s.wetSend.out, [s.reverb], 'and back on demand');
});

test('on the low tier both echo rooms are left out', () => {
  // A phone with 4 GB, as navigator.deviceMemory reports it.
  assert.equal(lowAudioTier({ navigator: { deviceMemory: 4, userAgent: 'Android Mobile' } }), true);
  assert.equal(lowAudioTier({ navigator: { deviceMemory: 8, userAgent: 'Android Mobile' } }), false);
  const { s } = setup({ memory: 4 });
  assert.ok(!s.reverb, 'no effects echo');
  s.play('hit');
  assert.equal(s.stats().echo, false);
  s.musicSource = () => 'Kampong Glam';
  s._musicTick();
  assert.equal(s.music.roomAllowed, false);
  assert.equal(s.music.room, null, 'the tune plays dry: its room is never made');
  // The game's own Low graphics count too, and so does the game saying so.
  const phone = { navigator: { deviceMemory: 8, userAgent: 'Android Mobile', maxTouchPoints: 5 }, screen: { width: 400, height: 800 }, matchMedia: () => ({ matches: true }) };
  localStorage.setItem('singaporescape:gfx', 'low');
  assert.equal(lowAudioTier(phone), true);
  localStorage.setItem('singaporescape:gfx', 'high');
  assert.equal(lowAudioTier(phone), false);
  const { s: t } = setup();
  t.lowTierSource = () => true;
  t._tierAt = -Infinity;
  assert.equal(t._lowTier(10), true);
});

test("the tune's room is connected while it plays and rests while the music is off", () => {
  fakeAudio();
  const ctx = new window.AudioContext();
  const out = ctx.createGain();
  const score = { bpm: 80, lead: 'keys', pattern: 'gentle', chords: [[48, 60, 64, 67]], melody: [[[0, 72, 1]]] };
  const m = new RegionMusic(ctx, out, () => score);
  assert.equal(m.room, null, 'made on first need');
  m.update('town', true);
  assert.ok(m.room, 'made when the tune starts');
  assert.deepEqual(m.send.out, [m.room]);
  assert.ok(m.active.gain.out.includes(m.send));
  ctx.currentTime = 1; m.update('town', false);
  assert.deepEqual(m.send.out, [m.room], 'still carrying the notes already playing');
  ctx.currentTime = 20; m.update('town', false);
  assert.equal(m.send.out.length, 0, 'rests once it has been quiet for longer than its tail');
  ctx.currentTime = 21; m.update('town', true);
  assert.deepEqual(m.send.out, [m.room], 'back with the music');
  m.roomAllowed = false;
  ctx.currentTime = 22; m.update('town', true);
  assert.equal(m.send.out.length, 0, 'left out on the low tier');
});
