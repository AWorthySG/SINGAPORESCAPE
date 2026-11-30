// Music that follows what is happening. The region tune (regionMusic.js) keeps
// playing; this adds synthesised layers under it in the tune's own key and
// tempo, and shapes it:
//   calm     the tune as written
//   combat   a soft kick and shaker on the beat and a driving bass on the
//            chord roots, in within a second or two of the first blow and
//            gone over about four seconds once nobody has struck for six
//   boss     the combat layers plus a low drone and timpani-like hits, with a
//            rising roll at the end of every fourth bar
//   victory  a beaten boss: the layers fall away under a short major sting
// A boss's entrance (its banner, game/cinematics.js) gets a sting of its own:
// a timpani roll into a dark minor chord, the opposite of the victory sting.
// and, over any of those, a few "moments": a muffled, quieter tune with a
// soft heartbeat while your life is very low, a brief dip under the level-up
// chime and quest-complete sting, a gentle dip while a conversation is open,
// and a thinner, softer tune in town at night (the picking pattern rests).
//
// The state machine (moodState, stepMood, moodMix and the note* events) is
// pure, so tests drive it without any audio. MoodLayers is the Web Audio part:
// its buses and filter are made once when audio unlocks, and only the short
// notes of a layer are made as they are scheduled, like the tune's own notes.
//
// Festivals (currentFestival(date)) could add a festive layer here later, as
// one more bus fed from MoodLayers._fill, chosen in moodMix.

export const COMBAT_HOLD = 6;        // seconds without a blow before a fight counts as over
export const BOSS_GRACE = 2;         // a boss out of sight this long hands back to the combat layers
export const VICTORY_SECONDS = 3.5;  // the sting's moment, before the tune settles
export const LOW_HP_IN = 0.25;       // life fraction that brings in the heartbeat...
export const LOW_HP_OUT = 0.35;      // ...and the higher one that lets it go (no flicker at the edge)
export const LAYER_RISE_TC = 0.4;    // setTargetAtTime constants: ~95% in 1.2s...
export const LAYER_FALL_TC = 1.1;    // ...and ~97% in 4s
export const DUCK = { dialogue: 0.6, sting: 0.45, lowHp: 0.7, night: 0.78 };
export const OPEN_CUTOFF = 18000;
const LOW_HP_CUTOFF = 750;
const NIGHT_CUTOFF = 3400;

/** A fresh mood: calm, nothing remembered. */
export function moodState() {
  return { phase: 'calm', since: 0, lastFight: -Infinity, bossSeen: -Infinity, lowHp: false, duckUntil: -Infinity };
}

const enter = (s, phase, now) => { if (s.phase !== phase) { s.phase = phase; s.since = now; } };

/** A blow landed (you struck or were struck). The polled input covers most
 *  fights; this catches the first hit before the next poll. */
export function noteFight(s, now) {
  s.lastFight = now;
  if (s.phase === 'calm') enter(s, 'combat', now);
}

/** A boss fell. Returns true when that ends a boss fight you were in (so the
 *  caller plays the victory sting), false for a boss killed off-screen. */
export function noteBossDown(s, now) {
  if (s.phase !== 'boss' && now - s.bossSeen > BOSS_GRACE) return false;
  enter(s, 'victory', now);
  s.lastFight = -Infinity;    // only a new blow brings the drums back
  s.bossSeen = -Infinity;
  return true;
}

/** Dip the tune for a moment (under a chime or a sting). */
export function noteDuck(s, now, seconds) {
  s.duckUntil = Math.max(s.duckUntil, now + seconds);
}

/**
 * Move the state on to `now` from what the game says: input is
 * { alive, fighting, boss, hp (0..1), dialogue, night (0..1), town }.
 */
export function stepMood(s, input, now) {
  if (!input.alive) {
    // Death ends every fight at once; the tune comes back calm on respawn.
    enter(s, 'calm', now);
    s.lastFight = -Infinity;
    s.bossSeen = -Infinity;
    s.lowHp = false;
    return s;
  }
  const hp = Number.isFinite(input.hp) ? input.hp : 1;
  if (s.lowHp ? hp > LOW_HP_OUT : hp < LOW_HP_IN) s.lowHp = !s.lowHp;
  if (input.fighting) s.lastFight = now;
  if (input.boss) s.bossSeen = now;
  if (s.phase === 'victory') {
    if (now - s.since < VICTORY_SECONDS) return s;
    enter(s, 'calm', now);
  }
  if (input.boss) enter(s, 'boss', now);
  else if (s.phase === 'boss' && now - s.bossSeen > BOSS_GRACE) enter(s, 'combat', now);
  if (s.phase === 'calm' && input.fighting) enter(s, 'combat', now);
  if (s.phase === 'combat' && now - s.lastFight > COMBAT_HOLD) enter(s, 'calm', now);
  return s;
}

/**
 * The levels the mix should head for now, written into `out` (reused, so the
 * caller allocates nothing): pulse, bass and boss layers and the heartbeat
 * (0..1), the tune's level (duck, 0..1), its low-pass cutoff (Hz) and whether
 * the tune should thin out (rest its picking pattern).
 */
export function moodMix(s, input, now, out = {}) {
  const fight = s.phase === 'combat' || s.phase === 'boss';
  const thin = !!(input.town && input.night > 0.55 && !fight);
  out.pulse = fight ? 1 : 0;
  out.bass = fight ? 1 : 0;
  out.boss = s.phase === 'boss' ? 1 : 0;
  out.heart = s.lowHp && input.alive ? 1 : 0;
  let duck = 1;
  if (input.dialogue) duck *= DUCK.dialogue;
  if (now < s.duckUntil) duck *= DUCK.sting;
  if (out.heart) duck *= DUCK.lowHp;
  if (thin) duck *= DUCK.night;
  out.duck = duck;
  out.cutoff = out.heart ? LOW_HP_CUTOFF : thin ? NIGHT_CUTOFF : OPEN_CUTOFF;
  out.thin = thin;
  return out;
}

/** Which way a level is moving decides how fast: layers come in quicker than
 *  they leave, so a fight builds briskly and settles slowly. */
export const rampFor = (from, to) => (to > from ? LAYER_RISE_TC : LAYER_FALL_TC);

// ---------------------------------------------------------------- Web Audio
const LOOKAHEAD = 0.4;     // seconds of layer notes scheduled ahead (the mixer ticks every 120ms)
const AWAKE = 5;           // a layer keeps scheduling this long after its level falls to nothing
const HEART_GAP = 0.95;    // seconds between heartbeats
const FLOOR = 0.0001;
const midiHz = (midi) => 440 * 2 ** ((midi - 69) / 12);
// Peak levels of each layer's bus. The tune's voices peak around 0.2.
const LEVEL = { pulse: 0.9, bass: 0.85, boss: 0.9, heart: 0.8 };

/** The layers and shaping between the region tune and the music volume. */
export class MoodLayers {
  constructor(ctx, output, random = Math.random) {
    this.ctx = ctx;
    this.state = moodState();
    this.mix = { pulse: 0, bass: 0, boss: 0, heart: 0, duck: 1, cutoff: OPEN_CUTOFF, thin: false };
    this._target = { pulse: 0, bass: 0, boss: 0, heart: 0, duck: 1, cutoff: OPEN_CUTOFF };
    this._awake = { pulse: -Infinity, bass: -Infinity, boss: -Infinity, heart: -Infinity };
    this._track = null;
    this._step = 0;
    this._heartAt = 0;
    this._drone = null;
    // tune -> filter -> duck -> music volume; the drum, bass and boss layers
    // join at the filter so a dip or muffle takes them too. The heartbeat and
    // the stings skip the dip: they are what the dip makes room for.
    this.duck = ctx.createGain();
    this.duck.gain.value = 1;
    this.duck.connect(output);
    if (typeof ctx.createBiquadFilter === 'function') {
      this.filter = ctx.createBiquadFilter();
      this.filter.type = 'lowpass';
      this.filter.frequency.value = OPEN_CUTOFF;
      this.filter.Q.value = 0.4;
      this.filter.connect(this.duck);
    }
    this.input = this.filter || this.duck;
    this.bus = {};
    for (const name of ['pulse', 'bass', 'boss']) this.bus[name] = this._gain(this.input);
    this.bus.heart = this._gain(output);
    this.stingBus = ctx.createGain();
    this.stingBus.gain.value = 0.9;
    this.stingBus.connect(output);
    // Half a second of noise, made once, for the shaker and the drums' skins.
    const sr = ctx.sampleRate, n = Math.floor(sr * 0.5);
    this.noise = ctx.createBuffer(1, n, sr);
    const d = this.noise.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = random() * 2 - 1;
  }

  _gain(to) {
    const g = this.ctx.createGain();
    g.gain.value = 0;
    g.connect(to);
    return g;
  }

  /** Called by the mixer with the game's input. `track` is the region tune
   *  playing now (RegionMusic.active), which sets the key and the beat. */
  update(input, track, audible) {
    const now = this.ctx.currentTime;
    stepMood(this.state, input, now);
    const mix = moodMix(this.state, input, now, this.mix);
    for (const name of ['pulse', 'bass', 'boss', 'heart']) {
      const level = mix[name] * LEVEL[name];
      if (level > 0) this._awake[name] = now + AWAKE;
      this._glide(name, this.bus[name].gain, level, now);
    }
    this._glide('duck', this.duck.gain, mix.duck, now, mix.duck < this._target.duck ? 0.12 : 0.6);
    if (this.filter) this._glide('cutoff', this.filter.frequency, mix.cutoff, now, mix.cutoff < this._target.cutoff ? 0.25 : 0.8);
    if (!audible) return;
    this._fill(track, now);
    this._heartbeat(now);
  }

  /** Head a level towards `to`, only touching the node when the aim changes. */
  _glide(key, param, to, now, tc = rampFor(this._target[key], to)) {
    if (this._target[key] === to) return;
    this._target[key] = to;
    param.setTargetAtTime(to, now, tc);
  }

  /** Schedule the tune-locked layers on eighth notes up to the lookahead. */
  _fill(track, now) {
    const score = track?.score;
    const awake = this._awake.pulse > now || this._awake.bass > now || this._awake.boss > now;
    if (!score?.chords?.length || !awake) { this._droneOff(now); return; }
    const half = 30 / score.bpm;
    if (this._track !== track) {
      this._track = track;
      this._step = Math.max(0, Math.ceil((now - track.start) / half));
    }
    // After a stall (a background tab), skip what was missed rather than play it late.
    const behind = Math.ceil((now - track.start) / half);
    if (this._step < behind) this._step = behind;
    const until = now + LOOKAHEAD;
    for (;;) {
      const at = track.start + this._step * half;
      if (at >= until) break;
      if (at >= now) this._beat(score, this._step, at, half * 2, now);
      this._step++;
    }
    if (this._awake.boss <= now) this._droneOff(now);
  }

  _beat(score, step, at, beat, now) {
    const s = step % 8, bar = Math.floor(step / 8);
    let root = score.chords[bar % score.chords.length][0];
    while (root > 47) root -= 12;
    while (root < 33) root += 12;
    if (this._awake.pulse > now) {
      if (s === 0 || s === 4) this._kick(at, s === 0 ? 1 : 0.8);
      this._shaker(at, s % 2 ? 0.05 : 0.028);
    }
    if (this._awake.bass > now) {
      // Root on the beat, a push on the "and" of two, the fifth on three and
      // a lift to the octave: it drives without stepping on the tune's bass.
      const line = [[0, 0, 0.9], [3, 0, 0.4], [4, 7, 0.8], [6, 12, 0.35]];
      for (const [slot, interval, length] of line) if (slot === s) this._bass(at, root + interval, beat * length);
    }
    if (this._awake.boss > now) {
      if (s === 0) this._droneOn(root - 12, at);
      if (s === 0) this._timpani(at, root - 12, 1);
      else if (bar % 4 === 3 && s >= 4) this._timpani(at, root - 12 + (s - 4) * 2, 0.45 + (s - 4) * 0.15);
    }
  }

  _env(param, at, peak, attack, release) {
    param.setValueAtTime(FLOOR, at);
    param.linearRampToValueAtTime(peak, at + attack);
    param.exponentialRampToValueAtTime(FLOOR, at + attack + release);
  }

  _tone(dest, type, hz, at, peak, attack, release, slideTo = 0) {
    const o = this.ctx.createOscillator(), g = this.ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(hz, at);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, at + release);
    this._env(g.gain, at, peak, attack, release);
    o.connect(g); g.connect(dest);
    o.onended = () => { o.disconnect?.(); g.disconnect?.(); };
    o.start(at); o.stop(at + attack + release + 0.02);
  }

  _hiss(dest, at, peak, length, hz, type = 'highpass') {
    const src = this.ctx.createBufferSource(), g = this.ctx.createGain();
    src.buffer = this.noise;
    let tail = g;
    if (this.filter) {
      const f = this.ctx.createBiquadFilter();
      f.type = type; f.frequency.value = hz;
      g.connect(f); tail = f;
    }
    this._env(g.gain, at, peak, 0.004, length);
    src.connect(g); tail.connect(dest);
    src.onended = () => { src.disconnect?.(); g.disconnect?.(); if (tail !== g) tail.disconnect?.(); };
    src.start(at, ((at * 7.3) % 0.4) || 0, length + 0.05);
  }

  _kick(at, v) { this._tone(this.bus.pulse, 'sine', 120, at, 0.32 * v, 0.004, 0.2, 44); }
  _shaker(at, v) { this._hiss(this.bus.pulse, at, v, 0.05, 6500); }
  _bass(at, midi, length) {
    this._tone(this.bus.bass, 'triangle', midiHz(midi), at, 0.15, 0.012, Math.max(0.12, length));
    this._tone(this.bus.bass, 'sine', midiHz(midi + 12), at, 0.035, 0.012, Math.max(0.08, length * 0.6));
  }
  _timpani(at, midi, v, dest = this.bus.boss) {
    const hz = midiHz(Math.max(28, midi));
    this._tone(dest, 'sine', hz * 1.06, at, 0.34 * v, 0.006, 0.75, hz);
    this._hiss(dest, at, 0.08 * v, 0.06, 500, 'lowpass');
  }

  /** The boss drone: two low saws on the bar's root and fifth, softened by a
   *  low-pass. Made when a boss fight begins and stopped once it has faded. */
  _droneOn(midi, at) {
    const hz = midiHz(Math.max(26, midi));
    if (this._drone) {
      this._drone.a.frequency.setTargetAtTime(hz, at, 0.15);
      this._drone.b.frequency.setTargetAtTime(hz * 1.4983, at, 0.15);
      return;
    }
    const a = this.ctx.createOscillator(), b = this.ctx.createOscillator(), g = this.ctx.createGain();
    a.type = b.type = 'sawtooth';
    a.frequency.value = hz; b.frequency.value = hz * 1.4983;
    if (b.detune) b.detune.value = 6;   // a slight beat between the two keeps it alive
    g.gain.value = 0;
    g.gain.setTargetAtTime(0.05, at, 0.8);
    let out = g;
    if (this.filter) {
      out = this.ctx.createBiquadFilter();
      out.type = 'lowpass'; out.frequency.value = 260;
      g.connect(out);
    }
    out.connect(this.bus.boss);
    a.connect(g); b.connect(g);
    a.start(at); b.start(at);
    this._drone = { a, b, g, out };
  }

  _droneOff(now) {
    const d = this._drone;
    if (!d) return;
    this._drone = null;
    d.g.gain.setTargetAtTime(0, now, 0.15);
    d.a.stop(now + 1); d.b.stop(now + 1);
    d.a.onended = () => { d.a.disconnect?.(); d.b.disconnect?.(); d.g.disconnect?.(); if (d.out !== d.g) d.out.disconnect?.(); };
  }

  /** Lub-dub, low and soft, while life is very low. */
  _heartbeat(now) {
    if (this._awake.heart <= now) return;
    if (this._heartAt < now) this._heartAt = now + 0.05;
    while (this._heartAt < now + LOOKAHEAD) {
      const at = this._heartAt;
      this._tone(this.bus.heart, 'sine', 62, at, 0.3, 0.008, 0.16, 40);
      this._tone(this.bus.heart, 'sine', 55, at + 0.2, 0.2, 0.008, 0.14, 38);
      this._heartAt += HEART_GAP;
    }
  }

  /** A short sting in the tune's key: 'victory' (a boss beaten: a rising major
   *  arpeggio onto a held chord), 'quest' (a warm three-note lift) or 'boss'
   *  (a boss's entrance: see _bossSting). */
  sting(kind, score, delay = 0) {
    const now = this.ctx.currentTime + delay;
    let tonic = 60 + ((score?.chords?.[0]?.[0] ?? 48) % 12);
    if (tonic > 66) tonic -= 12;
    if (kind === 'boss') { this._bossSting(tonic, now); return; }
    const notes = kind === 'victory'
      ? [[0, 0, 0.3], [0.11, 4, 0.3], [0.22, 7, 0.3], [0.36, 12, 1.3], [0.36, 4, 1.2], [0.36, 7, 1.2]]
      : [[0, 7, 0.32], [0.12, 12, 0.32], [0.26, 16, 0.9]];
    for (const [t, interval, length] of notes) {
      const hz = midiHz(tonic + interval);
      this._tone(this.stingBus, 'triangle', hz, now + t, 0.1, 0.01, length);
      this._tone(this.stingBus, 'sine', hz * 2, now + t, 0.03, 0.01, length * 0.6);
    }
    if (kind === 'victory') this._timpani(now, tonic - 24, 0.8, this.stingBus);
  }

  /** A boss's entrance, timed to its banner (about a second and a half): a
   *  timpani roll swelling on the low tonic, then a dark minor chord with a
   *  semitone lean in the top voice that settles back down. Minor and low on
   *  purpose, so it reads as a threat where the victory sting reads as relief.
   *  About as loud as the victory sting at its peak (checked by rendering both). */
  _bossSting(tonic, now) {
    const low = tonic - 24;
    for (let i = 0; i < 7; i++) this._timpani(now + i * 0.09, low, 0.16 + i * 0.06, this.stingBus);
    const hit = now + 0.7;
    this._timpani(hit, low, 0.65, this.stingBus);
    for (const interval of [-12, 0, 3, 7]) {
      const hz = midiHz(tonic + interval);
      this._tone(this.stingBus, 'sawtooth', hz, hit, 0.03, 0.02, 1.4);
      this._tone(this.stingBus, 'triangle', hz, hit, 0.045, 0.02, 1.5);
    }
    // The lean: the minor sixth falling to the fifth, over the held chord.
    this._tone(this.stingBus, 'triangle', midiHz(tonic + 20), hit + 0.05, 0.055, 0.02, 0.45);
    this._tone(this.stingBus, 'triangle', midiHz(tonic + 19), hit + 0.5, 0.055, 0.02, 0.9);
  }
}
