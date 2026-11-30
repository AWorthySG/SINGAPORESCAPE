// Sound with a sense of place (src/audio/spatial.js and its use in sfx.js):
// effects pan and fade by where they come from, places echo, the world goes
// dull underwater, and footsteps follow the ground and the rain.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spatialMix, reverbWet, muffleHz, isUnderwater, footstepCue, GAIN_FLOOR, PAN_WIDTH,
  OPEN_WET, TOWN_WET, MUFFLED_HZ, OPEN_HZ } from '../src/audio/spatial.js';
import { Sfx } from '../src/audio/sfx.js';
import { ACTION_SOUNDS } from '../src/audio/actionSounds.js';
import { EventBus } from '../src/core/events.js';
import { TERRAIN } from '../src/data/world.js';
import { footFx } from '../src/game/footfx.js';
import { weatherAt, WEATHER_SLOT_MS, slotWeather } from '../src/render/weather.js';

test('a sound pans toward its side of the screen and fades gently with distance', () => {
  const here = spatialMix(0, 0, 12);
  assert.deepEqual({ ...here }, { pan: 0, gain: 1 }, 'on the hero: centred, full');
  const left = spatialMix(-6, 0, 12), right = spatialMix(6, 0, 12);
  assert.ok(left.pan < 0 && right.pan > 0);
  assert.ok(Math.abs(left.pan + right.pan) < 1e-12, 'mirror images');
  assert.ok(spatialMix(12, 0, 12).pan <= PAN_WIDTH && spatialMix(40, 0, 12).pan === PAN_WIDTH, 'never hard right');
  // Further is quieter, but anything on screen stays well audible, and nothing is ever silent.
  const g = [1, 4, 8, 12].map((d) => spatialMix(d, 0, 12).gain);
  for (let i = 1; i < g.length; i++) assert.ok(g[i] < g[i - 1]);
  assert.ok(g[3] > 0.5, 'at the screen edge, still over half as loud');
  assert.equal(spatialMix(500, 500, 12).gain, GAIN_FLOOR);
  // Straight above or below the hero: no lean, just distance.
  const above = spatialMix(0, -8, 12);
  assert.equal(above.pan, 0); assert.ok(above.gain < 1);
  // It reuses the object it is given (no garbage in a busy fight).
  const out = { pan: 0, gain: 1 };
  assert.equal(spatialMix(3, 1, 12, out), out);
  // Nonsense in, centred out.
  assert.deepEqual({ ...spatialMix(NaN, 0, 12) }, { pan: 0, gain: 1 });
});

test('the echo depends on the place: the arena and the Rift ring, towns a little, open country hardly', () => {
  const open = reverbWet('Bukit Timah'), town = reverbWet('Kampong Glam');
  assert.equal(open, OPEN_WET); assert.equal(town, TOWN_WET);
  for (const z of ['The Endless Gate', 'The Shadow Rift', 'Temasek Ruins']) assert.ok(reverbWet(z) >= 0.35, z);
  assert.ok(reverbWet('The Endless Gate') > town && town > open && open < 0.1);
  assert.equal(reverbWet(null), OPEN_WET);
  assert.ok(reverbWet('Bukit Timah', true) > open, 'underwater blooms');
  assert.equal(muffleHz(false), OPEN_HZ); assert.equal(muffleHz(true), MUFFLED_HZ);
  // Underwater only while actually down on a dive, not while up for air.
  assert.equal(isUnderwater({ action: { type: 'dive', maxBreath: 8, breath: 5, surface: 0 } }), true);
  assert.equal(isUnderwater({ action: { type: 'dive', maxBreath: 8, breath: 0, surface: 2 } }), false);
  assert.equal(isUnderwater({ action: { type: 'gather' } }), false);
  assert.equal(isUnderwater(null), false);
});

test('footsteps match the ground, and go wet in the rain (water is wet already)', () => {
  const kinds = [[TERRAIN.GRASS, 'grass'], [TERRAIN.DARKGRASS, 'grass'], [TERRAIN.PATH, 'path'], [TERRAIN.STONE, 'stone'],
    [TERRAIN.WOOD, 'wood'], [TERRAIN.SAND, 'sand'], [TERRAIN.WATER, 'water']];
  for (const [t, k] of kinds) {
    assert.equal(footstepCue(t, 0), `footstep:${k}`);
    assert.equal(footstepCue(t, 0.8), k === 'water' ? 'footstep:water' : `footstep:${k}:wet`);
    assert.ok(ACTION_SOUNDS[footstepCue(t, 0.8)], 'every cue has a recipe');
  }
  assert.equal(footstepCue(99, 0), null);
  assert.equal(footstepCue(TERRAIN.STONE, 0.1), 'footstep:stone', 'a drizzle leaves it dry');
});

test('footFx steps go wet while it rains where you are, but not under the Endless Gate roof', () => {
  // Find a raining moment of the forecast.
  let ms = 0;
  for (let s = 0; s < 500; s++) if (slotWeather(s) === 2) { ms = s * WEATHER_SLOT_MS + WEATHER_SLOT_MS / 2; break; }
  assert.ok(weatherAt(ms).rain > 0.5);
  const step = (zone) => {
    const sounds = [], player = { alive: true, x: 0, y: 0, walkPhase: 0.5 }, st = {};
    const game = { lowFx: true, playMs: ms, currentZoneName: zone, player,
      world: { terrainAt: () => TERRAIN.STONE }, bus: { emit: (_, s) => sounds.push(s) } };
    footFx(game, st);
    player.walkPhase = 1.5;
    footFx(game, st);
    return sounds;
  };
  assert.deepEqual(step('Kampong Glam'), ['footstep:stone:wet']);
  assert.deepEqual(step('The Endless Gate'), ['footstep:stone']);
});

// A pretend Web Audio with panners and a convolver, recording connections.
function fakeAudio() {
  const made = [];
  const param = () => { const ev = []; return { ev, value: 0, setValueAtTime(v, t) { ev.push(['set', v, t]); this.value = v; }, linearRampToValueAtTime: (v, t) => ev.push(['lin', v, t]), exponentialRampToValueAtTime: (v, t) => ev.push(['exp', v, t]), setTargetAtTime(v, t) { ev.push(['target', v, t]); this.value = v; } }; };
  const node = (kind, extra = {}) => { const n = { kind, gain: param(), frequency: param(), Q: param(), pan: param(), out: [], connect(to) { this.out.push(to); return to; }, start() {}, stop() {}, ...extra }; made.push(n); return n; };
  class Ctx {
    constructor() { this.currentTime = 0; this.sampleRate = 4000; this.state = 'running'; this.destination = node('dest'); }
    createGain() { return node('gain'); }
    createOscillator() { return node('osc', { type: 'sine' }); }
    createBiquadFilter() { return node('filter', { type: '' }); }
    createStereoPanner() { return node('panner'); }
    createConvolver() { return node('convolver', { buffer: null }); }
    createBuffer(c, n) { const d = Array.from({ length: c }, () => new Float32Array(n)); return { length: n, numberOfChannels: c, getChannelData: (i) => d[i] }; }
    createBufferSource() { return node('noise', { buffer: null }); }
    resume() { return Promise.resolve(); }
  }
  globalThis.window = { AudioContext: Ctx };
  const m = new Map();
  globalThis.localStorage = { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) };
  return made;
}
globalThis.setInterval = () => 0;   // keep the music and ambience timers from holding node open

function setup(ear = {}) {
  const made = fakeAudio();
  const bus = new EventBus();
  const s = new Sfx(bus);
  const where = { x: 50, y: 50, halfW: 12, zone: 'Bukit Timah', under: false, ...ear };
  s.listenerSource = (out) => Object.assign(out, where);
  s.unlock();
  return { s, made, bus, where };
}
const voices = (made) => made.filter((n) => n.kind === 'osc' || n.kind === 'noise');
// Where a voice first joins the shared graph: a panner, or the muffle (centre).
const route = (s, v) => { let n = v; for (let i = 0; i < 5 && n; i++) { if (n.kind === 'panner' || n === s.sfxIn) return n; n = n.out[0]; } return null; };

test('a hit on a monster to the left pans left and is quieter; one with no place stays centred', () => {
  const { s, made, bus } = setup();
  assert.equal(s.panners.length, 8, 'panners made once, on unlock');
  const built = made.length;
  bus.emit('sfx', 'hit:flesh', { x: 42, y: 50 });
  const placed = voices(made.slice(built));
  assert.ok(placed.length > 0);
  const panner = s.panners.find((p) => p.pan.ev.length);
  assert.ok(panner && panner.pan.value < 0, 'leans left');
  assert.ok(placed.every((v) => route(s, v) === panner), 'every part of it goes through that panner');
  assert.ok(panner.out[0] === s.sfxIn, 'into the shared muffle, slider and echo');
  // Its level is turned down a little for the distance.
  const env = placed.find((v) => v.kind === 'osc').out[0];
  const peak = Math.max(...env.gain.ev.filter((e) => e[0] === 'exp').map((e) => e[1]));
  s.ctx.currentTime = 5;
  const before = made.length;
  bus.emit('sfx', 'hit:flesh');
  const centred = voices(made.slice(before));
  assert.ok(centred.every((v) => route(s, v) === s.sfxIn), 'no place: no panner');
  const env2 = centred.find((v) => v.kind === 'osc').out[0];
  const peak2 = Math.max(...env2.gain.ev.filter((e) => e[0] === 'exp').map((e) => e[1]));
  assert.ok(peak < peak2, 'the distant one is quieter');
  // A blow right beside you is just "here".
  s.ctx.currentTime = 10;
  const n = s.panners.filter((p) => p.pan.ev.length).length;
  bus.emit('sfx', 'die', { x: 50, y: 50 });
  assert.equal(s.panners.filter((p) => p.pan.ev.length).length, n);
});

test('the echo send and the underwater muffle follow the place, and only move when it changes', () => {
  const { s, where } = setup({ zone: 'Bukit Timah' });
  assert.ok(s.reverb && s.reverb.buffer, 'the echo is built once on unlock');
  assert.equal(s.wetSend.gain.value, OPEN_WET);
  where.zone = 'The Shadow Rift';
  s._spaceTick();
  assert.equal(s.wetSend.gain.value, reverbWet('The Shadow Rift'));
  const events = s.wetSend.gain.ev.length;
  s._spaceTick(); s._spaceTick();
  assert.equal(s.wetSend.gain.ev.length, events, 'no new automation while nothing changes');
  where.under = true;
  s._spaceTick();
  assert.equal(s.sfxIn.frequency.value, MUFFLED_HZ);
  assert.equal(s.ambIn.frequency.value, MUFFLED_HZ, 'the ambience is muffled too');
  where.under = false;
  s._spaceTick();
  assert.equal(s.sfxIn.frequency.value, OPEN_HZ);
  // The ambience beds feed the muffle, which feeds the master (mute and volume still apply).
  assert.equal(s.amb.out.out[0], s.ambIn);
  assert.equal(s.ambIn.out[0], s.master);
  // Mute silences the lot, echo included.
  s.setMuted(true);
  assert.equal(s.master.gain.value, 0);
});

test('with no Web Audio at all, a placed sound is a quiet no-op', () => {
  delete globalThis.window;
  const s = new Sfx(new EventBus());
  s.unlock();
  assert.doesNotThrow(() => s.play('hit:flesh', { x: 1, y: 2 }));
  assert.doesNotThrow(() => s._spaceTick());
});
