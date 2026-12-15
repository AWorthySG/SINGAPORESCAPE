// Music that follows the fight (src/audio/adaptiveMusic.js): the pure state
// machine behind the layers, and the Web Audio part on a pretend context.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  BOSS_GRACE, COMBAT_HOLD, DUCK, LAYER_FALL_TC, LAYER_RISE_TC, LOW_HP_IN, LOW_HP_OUT, OPEN_CUTOFF, PIECES_KEPT, PIECES_KEPT_LOW,
  VICTORY_SECONDS, MoodLayers, moodMix, moodState, noteBossDown, noteDuck, noteFight, rampFor, stepMood,
} from '../src/audio/adaptiveMusic.js';
import { RegionMusic } from '../src/audio/regionMusic.js';

const calmInput = () => ({ alive: true, fighting: false, boss: false, hp: 1, dialogue: false, night: 0, town: false });
// Run the state from `from` to `to` seconds in the mixer's 0.12s steps.
function run(s, input, from, to) {
  for (let t = from; t <= to + 1e-9; t += 0.12) stepMood(s, input, t);
  return s;
}

test('calm -> combat -> calm: the layers come in with a fight and leave six seconds after the last blow', () => {
  const s = moodState(), input = calmInput();
  run(s, input, 0, 5);
  assert.equal(s.phase, 'calm');
  assert.deepEqual([moodMix(s, input, 5).pulse, moodMix(s, input, 5).bass, moodMix(s, input, 5).boss], [0, 0, 0]);
  input.fighting = true;
  stepMood(s, input, 5.1);
  assert.equal(s.phase, 'combat');
  const mix = moodMix(s, input, 5.1);
  assert.equal(mix.pulse, 1); assert.equal(mix.bass, 1); assert.equal(mix.boss, 0);
  run(s, input, 5.2, 20);
  input.fighting = false;
  run(s, input, 20.1, 20 + COMBAT_HOLD - 0.2);
  assert.equal(s.phase, 'combat', 'a short lull keeps the drums going');
  run(s, input, 20 + COMBAT_HOLD - 0.1, 20 + COMBAT_HOLD + 0.3);
  assert.equal(s.phase, 'calm');
  assert.equal(moodMix(s, input, 27).pulse, 0);
});

test('a blow heard on the bus starts the fight before the next poll, and keeps it alive', () => {
  const s = moodState(), input = calmInput();
  noteFight(s, 3);
  assert.equal(s.phase, 'combat');
  run(s, input, 3, 3 + COMBAT_HOLD - 0.5);
  noteFight(s, 3 + COMBAT_HOLD - 0.4);
  run(s, input, 3 + COMBAT_HOLD - 0.3, 3 + COMBAT_HOLD + 3);
  assert.equal(s.phase, 'combat', 'the second blow restarted the six seconds');
});

test('combat -> boss -> victory -> calm, with the sting only for a boss you were fighting', () => {
  const s = moodState(), input = calmInput();
  assert.equal(noteBossDown(s, 1), false, 'a boss falling elsewhere plays nothing');
  input.fighting = true;
  run(s, input, 2, 3);
  assert.equal(s.phase, 'combat');
  input.boss = true;
  stepMood(s, input, 3.2);
  assert.equal(s.phase, 'boss');
  assert.equal(moodMix(s, input, 3.2).boss, 1);
  assert.equal(moodMix(s, input, 3.2).pulse, 1, 'the boss layer adds to the fight layers');
  run(s, input, 3.3, 30);
  assert.equal(noteBossDown(s, 30.1), true);
  assert.equal(s.phase, 'victory');
  const mix = moodMix(s, input, 30.1);
  assert.deepEqual([mix.pulse, mix.bass, mix.boss], [0, 0, 0], 'everything falls away under the sting');
  // The boss bar lingers a beat and the hero is still swinging: the victory holds.
  run(s, input, 30.2, 30 + VICTORY_SECONDS - 0.2);
  assert.equal(s.phase, 'victory');
  input.fighting = false; input.boss = false;
  run(s, input, 30 + VICTORY_SECONDS, 30 + VICTORY_SECONDS + 1);
  assert.equal(s.phase, 'calm', 'and then the tune settles');
});

test('a boss that slips away hands back to the ordinary fight layers', () => {
  const s = moodState(), input = { ...calmInput(), fighting: true, boss: true };
  run(s, input, 0, 2);
  assert.equal(s.phase, 'boss');
  input.boss = false;
  run(s, input, 2.1, 2 + BOSS_GRACE - 0.2);
  assert.equal(s.phase, 'boss', 'a moment out of sight is not the end');
  run(s, input, 2 + BOSS_GRACE, 2 + BOSS_GRACE + 0.5);
  assert.equal(s.phase, 'combat');
  // Within the grace a boss falling still counts as yours.
  const t = moodState();
  run(t, { ...input, boss: true }, 0, 1);
  run(t, { ...input, boss: false }, 1.1, 1 + BOSS_GRACE - 0.3);
  assert.equal(noteBossDown(t, 1 + BOSS_GRACE - 0.2), true);
});

test('dying ends the fight at once', () => {
  const s = moodState(), input = { ...calmInput(), fighting: true, boss: true, hp: 0.1 };
  run(s, input, 0, 2);
  assert.equal(s.phase, 'boss'); assert.equal(s.lowHp, true);
  stepMood(s, { ...input, alive: false }, 2.1);
  assert.equal(s.phase, 'calm'); assert.equal(s.lowHp, false);
  assert.equal(moodMix(s, { ...input, alive: false }, 2.1).heart, 0);
});

test('very low life muffles and dips the tune under a heartbeat, with no flicker at the edge', () => {
  const s = moodState(), input = calmInput();
  input.hp = LOW_HP_IN + 0.02;
  stepMood(s, input, 0);
  assert.equal(s.lowHp, false);
  input.hp = LOW_HP_IN - 0.01;
  stepMood(s, input, 0.1);
  let mix = moodMix(s, input, 0.1);
  assert.equal(mix.heart, 1);
  assert.ok(mix.duck < 1 && mix.duck === DUCK.lowHp);
  assert.ok(mix.cutoff < 1000, 'muffled');
  input.hp = (LOW_HP_IN + LOW_HP_OUT) / 2;   // a sip of a potion, not yet safe
  stepMood(s, input, 0.2);
  assert.equal(s.lowHp, true);
  input.hp = LOW_HP_OUT + 0.01;
  stepMood(s, input, 0.3);
  mix = moodMix(s, input, 0.3);
  assert.equal(mix.heart, 0); assert.equal(mix.duck, 1); assert.equal(mix.cutoff, OPEN_CUTOFF);
});

test('a conversation and a chime each dip the tune; the dips stack and then lift', () => {
  const s = moodState(), input = calmInput();
  input.dialogue = true;
  stepMood(s, input, 1);
  assert.equal(moodMix(s, input, 1).duck, DUCK.dialogue);
  noteDuck(s, 1, 1.1);
  assert.ok(Math.abs(moodMix(s, input, 1.5).duck - DUCK.dialogue * DUCK.sting) < 1e-9);
  assert.equal(moodMix(s, input, 2.2).duck, DUCK.dialogue, 'the chime dip is brief');
  input.dialogue = false;
  assert.equal(moodMix(s, input, 2.3).duck, 1);
  noteDuck(s, 3, 2); noteDuck(s, 3.5, 0.5);
  assert.ok(moodMix(s, input, 4.8).duck < 1, 'a shorter dip never cuts a longer one short');
});

test('towns thin out at night, but not in a fight and not in the wild', () => {
  const s = moodState(), input = { ...calmInput(), town: true, night: 0.9 };
  stepMood(s, input, 0);
  let mix = moodMix(s, input, 0);
  assert.equal(mix.thin, true);
  assert.ok(mix.duck < 1 && mix.cutoff < OPEN_CUTOFF);
  assert.equal(moodMix(s, { ...input, night: 0.2 }, 0).thin, false, 'not by day');
  assert.equal(moodMix(s, { ...input, town: false }, 0).thin, false, 'not in the wild');
  noteFight(s, 1);
  mix = moodMix(s, input, 1);
  assert.equal(mix.thin, false); assert.equal(mix.pulse, 1);
});

test('layers come in quicker than they leave', () => {
  assert.equal(rampFor(0, 1), LAYER_RISE_TC);
  assert.equal(rampFor(1, 0), LAYER_FALL_TC);
  // setTargetAtTime reaches 1 - e^(-t/tc): in by ~1.5s, out over ~4s.
  assert.ok(1 - Math.exp(-1.5 / LAYER_RISE_TC) > 0.95);
  assert.ok(Math.exp(-4 / LAYER_FALL_TC) < 0.05);
});

// ---- The Web Audio part, on a pretend context ----
function fakeCtx() {
  const made = [];
  const param = () => ({ value: 0, calls: [],
    setValueAtTime(v, t) { this.calls.push(['set', v, t]); }, linearRampToValueAtTime(v, t) { this.calls.push(['lin', v, t]); },
    exponentialRampToValueAtTime(v, t) { this.calls.push(['exp', v, t]); }, setTargetAtTime(v, t, c) { this.calls.push(['target', v, t, c]); },
    cancelScheduledValues() {} });
  const node = (kind, extra = {}) => { const n = { kind, gain: param(), frequency: param(), Q: param(), detune: param(), out: [],
    connect(o) { this.out.push(o); return o; }, disconnect() {}, start(t, offset) { this.startAt = t; this.offset = offset; }, stop(t) { this.stopAt = t; }, ...extra }; made.push(n); return n; };
  const ctx = {
    currentTime: 0, sampleRate: 8000, state: 'running', made,
    createGain: () => node('gain'), createOscillator: () => node('osc'), createBiquadFilter: () => node('filter'),
    createBufferSource: () => node('noise'),
    createBuffer: (c, n) => { const d = new Float32Array(n); return { length: n, getChannelData: () => d }; },
  };
  return ctx;
}
const score = { title: 'test', bpm: 120, lead: 'keys', pattern: 'gentle', chords: [[45, 57, 60, 64], [41, 57, 60, 65]], melody: [[], []] };

test('the layers are built once, and only make notes while a fight is on', () => {
  const ctx = fakeCtx(), out = ctx.createGain();
  const mood = new MoodLayers(ctx, out, () => 0.5);
  const built = ctx.made.length;
  const track = { score, start: 0 };
  const input = calmInput();
  for (let t = 0; t < 3; t += 0.12) { ctx.currentTime = t; mood.update(input, track, true); }
  assert.equal(ctx.made.length, built, 'calm makes nothing');
  input.fighting = true;
  for (let t = 3; t < 6; t += 0.12) { ctx.currentTime = t; mood.update(input, track, true); }
  const voices = ctx.made.slice(built).filter((n) => n.kind === 'osc');
  assert.ok(voices.length > 6, 'kicks and bass notes');
  // In key: the bass line's notes sit on the chords' roots (A and F) and fifths.
  const hz = voices.filter((v) => v.type === 'triangle').map((v) => v.frequency.calls[0][1]);
  const pc = (f) => Math.round(69 + 12 * Math.log2(f / 440)) % 12;   // 0 = C
  const bassPcs = new Set(hz.map(pc));
  assert.ok(bassPcs.size >= 2);
  for (const p of bassPcs) assert.ok([0, 4, 5, 9].includes(p), `pitch class ${p} belongs to A or F`);
  // The bus levels glide (no jumps), rising quicker than they will fall.
  const pulseCalls = mood.bus.pulse.gain.calls;
  assert.ok(pulseCalls.length >= 1 && pulseCalls.every((c) => c[0] === 'target'));
  assert.equal(pulseCalls.at(-1)[3], LAYER_RISE_TC);
  input.fighting = false;
  for (let t = 6; t < 6 + COMBAT_HOLD + 0.5; t += 0.12) { ctx.currentTime = t; mood.update(input, track, true); }
  assert.equal(mood.state.phase, 'calm');
  assert.equal(mood.bus.pulse.gain.calls.at(-1)[1], 0);
  assert.equal(mood.bus.pulse.gain.calls.at(-1)[3], LAYER_FALL_TC);
  // After the fade, the layer goes quiet and stops scheduling.
  for (let t = 13; t < 20; t += 0.12) { ctx.currentTime = t; mood.update(input, track, true); }
  const settled = ctx.made.length;
  for (let t = 20; t < 22; t += 0.12) { ctx.currentTime = t; mood.update(input, track, true); }
  assert.equal(ctx.made.length, settled);
});

test('a boss brings a drone that stops once the fight has faded; nothing is scheduled while inaudible', () => {
  const ctx = fakeCtx(), out = ctx.createGain();
  const mood = new MoodLayers(ctx, out, () => 0.5);
  const track = { score, start: 0 };
  const input = { ...calmInput(), fighting: true, boss: true };
  for (let t = 0; t < 3; t += 0.12) { ctx.currentTime = t; mood.update(input, track, true); }
  assert.ok(mood._drone, 'the drone is up');
  const drone = mood._drone;
  input.fighting = false; input.boss = false;
  for (let t = 3; t < 20; t += 0.12) { ctx.currentTime = t; mood.update(input, track, true); }
  assert.equal(mood._drone, null);
  assert.ok(Number.isFinite(drone.a.stopAt));
  const before = ctx.made.length;
  input.fighting = true;
  for (let t = 20; t < 23; t += 0.12) { ctx.currentTime = t; mood.update(input, track, false); }
  assert.equal(ctx.made.length, before, 'music off: no notes');
  mood.sting('victory', score);
  assert.ok(ctx.made.length > before, 'the sting plays');
});

test('the region tune rests its picking pattern when thinned', () => {
  const count = (thin) => {
    const c = fakeCtx();
    const m = new RegionMusic(c, c.createGain(), () => score);
    m.thin = thin;
    for (let t = 0; t < 8; t += 0.12) { c.currentTime = t; m.update('x', true); }
    return c.made.filter((n) => n.kind === 'osc').length;
  };
  const full = count(false), thin = count(true);
  assert.ok(thin < full, `thinned ${thin} < full ${full}`);
});

test("a boss's entrance gets a sting: a swelling timpani roll into a minor chord in the tune's key", () => {
  const ctx = fakeCtx(), out = ctx.createGain();
  const mood = new MoodLayers(ctx, out, () => 0.5);
  const before = ctx.made.length;
  mood.sting('boss', score);
  const made = ctx.made.slice(before);
  const oscs = made.filter((n) => n.kind === 'osc');
  assert.ok(oscs.length >= 12, 'roll, chord and lean');
  // Everything goes to the sting bus (through its own gain), so the dip under it leaves it whole.
  const gains = made.filter((n) => n.kind === 'gain');
  assert.ok(gains.every((g) => g.out.every((o) => o === mood.stingBus || o.kind === 'filter')));
  // The roll swells: each drum's peak is louder than the one before, ending on the big hit.
  const drums = oscs.filter((o) => o.type === 'sine');
  const peaks = drums.map((o) => gains.find((g) => o.out.includes(g)).gain.calls[1][1]);
  for (let i = 1; i < peaks.length; i++) assert.ok(peaks[i] > peaks[i - 1], `drum ${i} louder`);
  // The chord is minor, on the tune's tonic (A: the score's first chord): A, C and E.
  const pc = (f) => ((Math.round(69 + 12 * Math.log2(f / 440)) % 12) + 12) % 12;
  const chord = new Set(oscs.filter((o) => o.type === 'sawtooth').map((o) => pc(o.frequency.calls[0][1])));
  assert.deepEqual([...chord].sort((a, b) => a - b), [0, 4, 9]);
  // It lasts about as long as the entrance banner (1.5s), give or take.
  const end = Math.max(...oscs.map((o) => o.stopAt));
  assert.ok(end > 1.2 && end < 2.6, `ends at ${end}`);
});

// ---- Pieces rendered once (an OfflineAudioContext), on a pretend one ----
// Each render keeps the nodes it was given and finishes when the test says so,
// handing back a buffer the length it was asked for.
function fakeOffline() {
  const renders = [];
  function Offline(channels, length, sampleRate) {
    const off = fakeCtx();
    const data = new Float32Array(length);
    Object.assign(off, { channels, length, sampleRate });
    off.destination = { kind: 'dest', context: off, out: [] };
    off.startRendering = () => new Promise((resolve) => {
      off.finish = () => resolve({ length, sampleRate, offline: off, getChannelData: () => data });
    });
    renders.push(off);
    return off;
  }
  return { Offline, renders };
}
async function finish(renders) {
  for (const r of renders) r.finish?.();
  await new Promise((r) => setTimeout(r, 0));
}
const tones = (nodes) => nodes.filter((n) => n.kind === 'osc').map((o) => [o.type, Math.round(o.frequency.calls[0][1]), o.startAt]);

test('the fight layers are rendered once, then play from buffers: the pulse as one looping source, a bar of bass as one source', async () => {
  const ctx = fakeCtx(), out = ctx.createGain();
  const { Offline, renders } = fakeOffline();
  const mood = new MoodLayers(ctx, out, () => 0.5, Offline);
  const track = { score, start: 0 };
  const input = { ...calmInput(), fighting: true };
  const run = (from, to) => { for (let t = from; t < to; t += 0.12) { ctx.currentTime = t; mood.update(input, track, true); } };
  // The first bars play live, as before, while their pieces render: each once.
  run(0, 4);
  assert.ok(ctx.made.some((n) => n.kind === 'osc'), 'live notes meanwhile');
  assert.deepEqual([...mood._kept.keys()].sort(), ['bass:120:41', 'bass:120:45', 'pulse:120']);
  assert.equal(renders.length, 3);
  // The pieces hold the notes the live layers play. Two bars of pulse: kicks on
  // beats one and three, the brush on beat four of the first bar.
  assert.deepEqual(renders[0].made.filter((n) => n.kind === 'osc').map((o) => o.startAt), [0, 1, 2, 3]);
  assert.deepEqual(renders[0].made.filter((n) => n.kind === 'noise').map((n) => n.startAt), [1.5]);
  // A bar of bass on A: the root and its octave, then the fifth (E) and its octave on beat three.
  assert.deepEqual(tones(renders[1].made), [['triangle', 110, 0], ['sine', 220, 0], ['triangle', 165, 1], ['sine', 330, 1]]);
  const root = renders[1].made.find((n) => n.kind === 'osc');
  assert.equal(root.out[0].gain.calls[1][1], 0.105, 'at its own level');
  assert.equal(root.out[0].out[0], renders[1].destination);
  await finish(renders);
  // Once ready, the pulse loops from the next eighth due, at that eighth's place in the loop.
  run(4, 6);
  const loop = mood._loops.pulse;
  assert.ok(loop, 'the pulse loops');
  assert.equal(loop.src.buffer.offline, renders[0]);
  assert.equal(loop.src.loop, true);
  assert.equal(loop.src.loopEnd, 4, 'round every two bars (120 bpm)');
  const step = Math.round(loop.src.startAt / 0.25);
  assert.ok(step >= 16 && Math.abs(loop.src.startAt - step * 0.25) < 1e-9, 'on an eighth of the tune');
  assert.ok(Math.abs(loop.src.offset - (step % 16) * 0.25) < 1e-9, 'at the matching place in the loop');
  assert.equal(loop.src.out[0], loop.g);
  assert.equal(loop.g.out[0], mood.bus.pulse, 'through the pulse bus, so its level and fades still apply');
  // From then on a bar of bass is one source, and nothing else is made.
  const before = ctx.made.length;
  run(6, 10);
  const made = ctx.made.slice(before);
  assert.ok(made.length >= 2, 'a bar of bass at a time');
  for (const n of made) {
    assert.equal(n.kind, 'noise', 'only buffer sources: no oscillators, gains or filters');
    assert.ok(n.buffer.offline === renders[1] || n.buffer.offline === renders[2]);
    assert.equal(n.out[0], mood.bus.bass);
  }
  assert.equal(mood._loops.pulse, loop, 'the one loop carries on');
  assert.equal(renders.length, 3, 'nothing rendered again');
  // The fight fades: the loop stops with the layer.
  input.fighting = false;
  run(10, 10 + COMBAT_HOLD + 8);
  assert.equal(mood._loops.pulse, null);
  assert.ok(Number.isFinite(loop.src.stopAt));
});

test('the heartbeat loops from its piece, a sting heard again is one source, and the low tier keeps fewer pieces', async () => {
  const ctx = fakeCtx(), out = ctx.createGain();
  const { Offline, renders } = fakeOffline();
  const mood = new MoodLayers(ctx, out, () => 0.5, Offline);
  const track = { score, start: 0 };
  const input = { ...calmInput(), hp: 0.1 };
  ctx.currentTime = 0; mood.update(input, track, true);
  assert.equal(renders.length, 1, 'the heartbeat renders');
  assert.deepEqual(tones(renders[0].made), [['sine', 78, 0], ['sine', 67, 0.25]], 'lub-dub');
  assert.ok(ctx.made.some((n) => n.kind === 'osc'), 'and beats live meanwhile');
  await finish(renders);
  ctx.currentTime = 0.12; mood.update(input, track, true);
  const heart = mood._loops.heart;
  assert.ok(heart && heart.src.loop, 'then loops');
  assert.equal(heart.src.loopEnd, 1.15);
  assert.equal(heart.src.startAt, 1.15, 'from the next beat due');
  assert.equal(heart.g.out[0], mood.bus.heart);
  const before = ctx.made.length;
  for (let t = 0.24; t < 4; t += 0.12) { ctx.currentTime = t; mood.update(input, track, true); }
  assert.equal(ctx.made.length, before, 'nothing more is made while it beats');
  ctx.currentTime = 4; mood.update(input, track, false);
  assert.equal(mood._loops.heart, null, 'it rests while the music is off');
  assert.ok(Number.isFinite(heart.src.stopAt));
  // A boss's entrance: live the first time, rendered with the same notes, then one source.
  const k = ctx.made.length;
  mood.sting('boss', score);
  assert.equal(renders.length, 2);
  const pitches = (nodes) => nodes.filter((n) => n.kind === 'osc').map((o) => [o.type, o.frequency.calls[0][1]]);
  assert.deepEqual(pitches(renders[1].made), pitches(ctx.made.slice(k)));
  await finish(renders);
  const n = ctx.made.length;
  mood.sting('boss', score);
  const again = ctx.made.slice(n);
  assert.equal(again.length, 1);
  assert.equal(again[0].buffer.offline, renders[1]);
  assert.equal(again[0].out[0], mood.stingBus);
  // The cache is bounded, the least recently heard going first; tighter on the low tier.
  mood.lowTier = true;
  for (let i = 0; i < 40; i++) mood._piece(`test:${i}`, 0.1, () => {});
  assert.equal(mood._kept.size, PIECES_KEPT_LOW);
  assert.ok(mood._kept.has('test:39') && !mood._kept.has('test:0') && !mood._kept.has('heart'));
  mood.lowTier = false;
  for (let i = 40; i < 80; i++) mood._piece(`test:${i}`, 0.1, () => {});
  assert.equal(mood._kept.size, PIECES_KEPT);
});
