// Music that follows what is happening. The region tune (regionMusic.js) keeps
// playing; this adds synthesised layers under it in the tune's own key and
// tempo, and shapes it:
//   calm     the tune as written
//   combat   a low pulse, quiet brush and long bass notes on the chord tones
//   boss     the combat layers plus a low drone and sparse timpani
//   victory  a beaten boss: the layers fall away under a soft major arpeggio
// A boss's entrance (its banner, game/cinematics.js) gets a sting of its own:
// a soft timpani swell into a minor chord.
// and, over any of those, a few "moments": a muffled, quieter tune with a
// soft heartbeat while your life is very low, a brief dip under the level-up
// chime and quest-complete sting, a gentle dip while a conversation is open,
// and a thinner, softer tune in town at night (the picking pattern rests).
//
// The state machine (moodState, stepMood, moodMix and the note* events) is
// pure, so tests drive it without any audio. MoodLayers is the Web Audio part:
// its buses and filter are made once when audio unlocks, and each piece of a
// layer (two bars of pulse, a bar of bass, a drum hit, a heartbeat, a sting) is
// rendered once into a buffer and replayed from it (see PIECES_KEPT). Until a
// piece is ready, and where the browser can't render ahead, its notes are made
// as they are scheduled, like the tune's own notes.
//
// Festivals (currentFestival(date)) could add a festive layer here later, as
// one more bus fed from MoodLayers._fill, chosen in moodMix.

export const COMBAT_HOLD = 6;        // seconds without a blow before a fight counts as over
export const BOSS_GRACE = 2;         // a boss out of sight this long hands back to the combat layers
export const VICTORY_SECONDS = 3.5;  // the sting's moment, before the tune settles
export const LOW_HP_IN = 0.25;       // life fraction that brings in the heartbeat...
export const LOW_HP_OUT = 0.35;      // ...and the higher one that lets it go (no flicker at the edge)
export const LAYER_RISE_TC = 0.48;   // setTargetAtTime constants: ~95% in 1.4s...
export const LAYER_FALL_TC = 1.3;    // ...and ~95% in 4s
export const DUCK = { dialogue: 0.6, sting: 0.72, lowHp: 0.82, night: 0.78 };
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

/** Fade the layers in gently and give them a longer decay. */
export const rampFor = (from, to) => (to > from ? LAYER_RISE_TC : LAYER_FALL_TC);

// ---------------------------------------------------------------- Web Audio
const LOOKAHEAD = 0.4;     // seconds of layer notes scheduled ahead (the mixer ticks every 120ms)
const AWAKE = 5;           // a layer keeps scheduling this long after its level falls to nothing
const HEART_GAP = 1.15;    // seconds between heartbeats
const NOISE_SECONDS = 0.5;
const FLOOR = 0.0001;
const midiHz = (midi) => 440 * 2 ** ((midi - 69) / 12);
// Keep the fight texture under the regional melody.
const LEVEL = { pulse: 0.34, bass: 0.43, boss: 0.37, heart: 0.34 };

// ---- Pieces made once, played many times (as the sound effects are, sfx.js) ----
// A fight made a dozen oscillators, gains and filters a bar: two kicks, a
// brush, two bass notes in two voices each, a timpani hit. Now each piece is
// rendered once, the first time it is heard, at its own levels; the layer's
// bus still sets its level and fades. The pulse and the heartbeat then play as
// one looping source each for as long as they last (they repeat every two bars
// and every beat, whatever the key); a bar of bass and a drum hit, which follow
// the chords, as one source a bar; a sting as one source.
export const PIECES_KEPT = 32;      // rendered pieces kept; the least recently heard go first
// ...and on the low tier, about one tune's worth: its pulse, its bars of bass
// (at most six roots a tune), its boss drums, the heartbeat and the stings.
export const PIECES_KEPT_LOW = 16;
const TAIL = 0.5;            // seconds a loop's last notes ring past its end (folded back onto its start)
const PULSE_STEPS = 16;      // the pulse comes round every two bars of eighths (the brush is every other bar)
const DRUM_SECONDS = 0.95;   // a timpani hit has rung out by then
const STING_SECONDS = 2.4;   // the longest sting (the boss's chord) has died away by then

/** The layers and shaping between the region tune and the music volume. */
export class MoodLayers {
  // `Offline` is the browser's OfflineAudioContext, to render the pieces with
  // (the mixer passes it; without it, as in the tests, every note plays live).
  constructor(ctx, output, random = Math.random, Offline = null) {
    this.ctx = ctx;
    this.state = moodState();
    this.mix = { pulse: 0, bass: 0, boss: 0, heart: 0, duck: 1, cutoff: OPEN_CUTOFF, thin: false };
    this._target = { pulse: 0, bass: 0, boss: 0, heart: 0, duck: 1, cutoff: OPEN_CUTOFF };
    this._awake = { pulse: -Infinity, bass: -Infinity, boss: -Infinity, heart: -Infinity };
    this._track = null;
    this._step = 0;
    this._heartAt = 0;
    this._drone = null;
    this.Offline = Offline;
    this.lowTier = false;      // set by the mixer: keep fewer pieces
    this._kept = new Map();    // rendered pieces by name, the least recently heard first
    this._renderFails = 0;
    this._loops = { pulse: null, heart: null };   // the looping sources playing now
    this._bassFrom = -1;       // the step whose bar of bass last came from its piece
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
    this.stingBus.gain.value = 0.78;
    this.stingBus.connect(output);
    // Shared noise for the quiet brush and the timpani skin.
    const sr = ctx.sampleRate, n = Math.floor(sr * NOISE_SECONDS);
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
    this._glide('duck', this.duck.gain, mix.duck, now, mix.duck < this._target.duck ? 0.21 : 0.85);
    if (this.filter) this._glide('cutoff', this.filter.frequency, mix.cutoff, now, mix.cutoff < this._target.cutoff ? 0.25 : 0.8);
    if (!audible) {
      // Nothing is scheduled while the music can't be heard, and the loops rest.
      this._loopOff('pulse', now);
      this._loopOff('heart', now);
      return;
    }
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
    if (!score?.chords?.length || !awake) { this._droneOff(now); this._loopOff('pulse', now); return; }
    const half = 30 / score.bpm;
    if (this._track !== track) {
      this._track = track;
      this._step = Math.max(0, Math.ceil((now - track.start) / half));
      // A new tune: the pulse starts again on its beat, and its bass from its own bar.
      this._loopOff('pulse', now);
      this._bassFrom = -1;
    }
    // After a stall (a background tab), skip what was missed rather than play it late.
    const behind = Math.ceil((now - track.start) / half);
    if (this._step < behind) this._step = behind;
    this._pulse(track, half, now);
    const until = now + LOOKAHEAD;
    for (;;) {
      const at = track.start + this._step * half;
      if (at >= until) break;
      if (at >= now) this._beat(score, this._step, at, half * 2, now);
      this._step++;
    }
    if (this._awake.boss <= now) this._droneOff(now);
  }

  /** The pulse is the same two bars in any key, so once its piece is ready it
   *  plays as one looping source: started on the next eighth due, at that
   *  eighth's place in the loop, until the fight fades or the tune changes. */
  _pulse(track, half, now) {
    if (this._awake.pulse <= now) { this._loopOff('pulse', now); return; }
    if (this._loops.pulse) return;
    const length = PULSE_STEPS * half;
    const piece = this._piece(`pulse:${track.score.bpm}`, length, (dest) => {
      for (let step = 0; step < PULSE_STEPS; step++) this._pulseNotes(step, step * half, dest);
    }, true);
    if (piece) this._loopOn('pulse', piece, this.bus.pulse, track.start + this._step * half, (this._step % PULSE_STEPS) * half, length);
  }

  _beat(score, step, at, beat, now) {
    const s = step % 8, bar = Math.floor(step / 8);
    let root = score.chords[bar % score.chords.length][0];
    while (root > 47) root -= 12;
    while (root < 33) root += 12;
    if (this._awake.pulse > now && !this._loops.pulse) this._pulseNotes(step, at);
    if (this._awake.bass > now) {
      // A bar of bass: the root for two beats, then the fifth on beat three
      // (which rings 1.65 beats after its 0.18s rise). From its piece when it
      // is ready; the fifth alone is played live when its bar began without it.
      if (s === 0) {
        const piece = this._piece(`bass:${score.bpm}:${root}`, beat * 3.65 + 0.25, (dest) => {
          this._bass(0, root, beat * 2, dest);
          this._bass(beat * 2, root + 7, beat * 1.65, dest);
        });
        if (piece) { this._play(piece, this.bus.bass, at); this._bassFrom = step; } else this._bass(at, root, beat * 2);
      }
      if (s === 4 && this._bassFrom !== step - 4) this._bass(at, root + 7, beat * 1.65);
    }
    if (this._awake.boss > now) {
      if (s === 0) this._droneOn(root, at);
      if (s === 0 && bar % 2 === 0) {
        const midi = root - 12;
        const piece = this._piece(`drum:${midi}`, DRUM_SECONDS, (dest) => this._timpani(0, midi, 0.55, dest));
        if (piece) this._play(piece, this.bus.boss, at); else this._timpani(at, midi, 0.55);
      }
    }
  }

  /** The pulse on one eighth: a kick on beats one and three, and a quiet
   *  brush on beat four of every other bar. */
  _pulseNotes(step, at, dest = this.bus.pulse) {
    const s = step % 8;
    if (s === 0 || s === 4) this._kick(at, s === 0 ? 1 : 0.66, dest);
    if (s === 6 && Math.floor(step / 8) % 2 === 0) this._hiss(dest, at, 0.045, 0.2, 1400);
  }

  _env(param, at, peak, attack, release) {
    param.setValueAtTime(FLOOR, at);
    param.linearRampToValueAtTime(peak, at + attack);
    param.exponentialRampToValueAtTime(FLOOR, at + attack + release);
  }

  // A note is made in the context of the node it plays into: the game's, or
  // the offline one a piece is being rendered in. (The tests' pretend nodes
  // name no context: theirs is the game's.)
  _tone(dest, type, hz, at, peak, attack, release, slideTo = 0) {
    const c = dest.context || this.ctx;
    const o = c.createOscillator(), g = c.createGain();
    o.type = type;
    o.frequency.setValueAtTime(hz, at);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, at + release);
    this._env(g.gain, at, peak, attack, release);
    o.connect(g); g.connect(dest);
    o.onended = () => { o.disconnect?.(); g.disconnect?.(); };
    o.start(at); o.stop(at + attack + release + 0.02);
  }

  _hiss(dest, at, peak, length, hz) {
    const c = dest.context || this.ctx;
    const src = c.createBufferSource(), g = c.createGain();
    src.buffer = this.noise;
    let tail = g;
    if (this.filter) {
      const f = c.createBiquadFilter();
      f.type = 'lowpass'; f.frequency.value = hz;
      g.connect(f); tail = f;
    }
    this._env(g.gain, at, peak, 0.024, length);
    src.connect(g); tail.connect(dest);
    src.onended = () => { src.disconnect?.(); g.disconnect?.(); if (tail !== g) tail.disconnect?.(); };
    const duration = length + 0.05;
    src.start(at, (at * 7.3) % (NOISE_SECONDS - duration), duration);
  }

  _kick(at, v, dest = this.bus.pulse) { this._tone(dest, 'sine', 84, at, 0.14 * v, 0.045, 0.40, 56); }
  _bass(at, midi, length, dest = this.bus.bass) {
    this._tone(dest, 'triangle', midiHz(midi), at, 0.105, 0.18, length);
    this._tone(dest, 'sine', midiHz(midi + 12), at, 0.022, 0.18, length * 0.7);
  }
  _timpani(at, midi, v, dest = this.bus.boss) {
    const hz = midiHz(Math.max(28, midi));
    this._tone(dest, 'sine', hz * 1.04, at, 0.15 * v, 0.045, 0.82, hz);
    this._hiss(dest, at, 0.037 * v, 0.10, 470);
  }

  /** The boss drone: two soft tones on the bar's root and fifth, joined by a
   *  low-pass. Made when a boss fight begins and stopped once it has faded. */
  _droneOn(midi, at) {
    const hz = midiHz(Math.max(26, midi));
    if (this._drone) {
      this._drone.a.frequency.setTargetAtTime(hz, at, 0.35);
      this._drone.b.frequency.setTargetAtTime(hz * 1.4983, at, 0.35);
      return;
    }
    const a = this.ctx.createOscillator(), b = this.ctx.createOscillator(), g = this.ctx.createGain();
    a.type = 'sine'; b.type = 'triangle';
    a.frequency.value = hz; b.frequency.value = hz * 1.4983;
    g.gain.value = 0;
    g.gain.setTargetAtTime(0.045, at, 1.25);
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

  /** Lub-dub, low and soft, while life is very low: one looping source once
   *  its piece is ready (it keeps its own time, whatever the tune). */
  _heartbeat(now) {
    if (this._awake.heart <= now) { this._loopOff('heart', now); return; }
    if (this._loops.heart) return;
    if (this._heartAt < now) this._heartAt = now + 0.05;
    const piece = this._piece('heart', HEART_GAP, (dest) => this._lubDub(0, dest), true);
    if (piece) { this._loopOn('heart', piece, this.bus.heart, this._heartAt, 0, HEART_GAP); return; }
    while (this._heartAt < now + LOOKAHEAD) {
      this._lubDub(this._heartAt);
      this._heartAt += HEART_GAP;
    }
  }

  _lubDub(at, dest = this.bus.heart) {
    this._tone(dest, 'sine', 78, at, 0.13, 0.064, 0.26, 57);
    this._tone(dest, 'sine', 67, at + 0.25, 0.075, 0.054, 0.24, 50);
  }

  /** A short sting in the tune's key: 'victory' (a boss beaten: a rising major
   *  arpeggio onto a held chord), 'quest' (a warm three-note lift) or 'boss'
   *  (a boss's entrance: see _bossSting). Heard before in this key, it plays
   *  from its piece. */
  sting(kind, score, delay = 0) {
    const now = this.ctx.currentTime + delay;
    let tonic = 60 + ((score?.chords?.[0]?.[0] ?? 48) % 12);
    if (tonic > 66) tonic -= 12;
    const piece = this._piece(`sting:${kind}:${tonic}`, STING_SECONDS, (dest) => this._stingNotes(kind, tonic, 0, dest));
    if (piece) this._play(piece, this.stingBus, now); else this._stingNotes(kind, tonic, now);
  }

  _stingNotes(kind, tonic, now, dest = this.stingBus) {
    if (kind === 'boss') { this._bossSting(tonic, now, dest); return; }
    const victory = kind === 'victory';
    const notes = victory
      ? [[0, 0, 0.65], [0.17, 4, 0.8], [0.34, 7, 0.95], [0.55, 12, 1.55], [0.55, 4, 1.3], [0.55, 7, 1.3]]
      : [[0, 7, 0.55], [0.15, 12, 0.65], [0.32, 16, 1.1]];
    const level = victory ? 0.075 : 0.057;
    for (const [t, interval, length] of notes) {
      const hz = midiHz(tonic + interval);
      this._tone(dest, 'sine', hz, now + t, level, 0.095, length);
      this._tone(dest, 'triangle', hz * 2, now + t, level * 0.14, 0.095, length * 0.6);
    }
  }

  /** The boss banner's soft drum swell into a low minor chord. The top
   *  voice settles by a semitone over the chord. */
  _bossSting(tonic, now, dest = this.stingBus) {
    const low = tonic - 24;
    for (let i = 0; i < 4; i++) this._timpani(now + i * 0.15, low, 0.14 + i * 0.075, dest);
    const hit = now + 0.7;
    this._timpani(hit, low, 0.48, dest);
    for (const interval of [-12, 0, 3, 7]) {
      const hz = midiHz(tonic + interval);
      this._tone(dest, 'sawtooth', hz, hit, 0.004, 0.14, 1.3);
      this._tone(dest, 'triangle', hz, hit, 0.038, 0.18, 1.45);
    }
    // The lean: the minor sixth falling to the fifth, over the held chord.
    this._tone(dest, 'triangle', midiHz(tonic + 20), hit + 0.05, 0.025, 0.13, 0.55);
    this._tone(dest, 'triangle', midiHz(tonic + 19), hit + 0.5, 0.025, 0.13, 0.90);
  }

  // ---- Pieces (see PIECES_KEPT) ----

  /** A piece's rendered buffer, by its name. Undefined until it is ready (the
   *  first ask starts its render, and the caller plays the notes live) and
   *  wherever the browser can't render ahead. `write(dest)` makes its notes
   *  from time 0 into dest, with the same methods that play them live;
   *  `seconds` is how long it lasts or, for a loop, how long it takes to come
   *  round. */
  _piece(name, seconds, write, loop = false) {
    if (!this.Offline) return undefined;
    let kept = this._kept.get(name);
    if (kept) {
      // Heard again: last in line to be forgotten.
      this._kept.delete(name); this._kept.set(name, kept);
      return kept.buffer || undefined;
    }
    kept = { buffer: null };
    this._kept.set(name, kept);
    const most = this.lowTier ? PIECES_KEPT_LOW : PIECES_KEPT;
    for (const old of this._kept.keys()) {
      if (this._kept.size <= most) break;
      this._kept.delete(old);
    }
    this._render(kept, seconds, write, loop);
    return undefined;
  }

  /** Render a piece in the background, in one channel at the game's rate. A
   *  loop is rendered a little past its end and that tail added back onto its
   *  start, so notes ringing over the join carry on as they do live. */
  _render(kept, seconds, write, loop) {
    const failed = () => {
      kept.failed = true;
      // A browser that can't render ahead keeps making every note live.
      if (++this._renderFails >= 3) this.Offline = null;
    };
    try {
      const sr = this.ctx.sampleRate;
      const off = new this.Offline(1, Math.ceil((seconds + (loop ? TAIL : 0)) * sr) + 1, sr);
      write(off.destination);
      const done = (buffer) => {
        if (kept.buffer || !buffer) return;
        if (loop) {
          const d = buffer.getChannelData(0), end = Math.round(seconds * sr);
          for (let i = end; i < d.length; i++) d[i - end] += d[i];
        }
        kept.buffer = buffer;
      };
      // Older Safari reports by event rather than a promise.
      off.oncomplete = (e) => done(e.renderedBuffer);
      off.startRendering()?.then?.(done, failed);
    } catch { failed(); }
  }

  /** Play a piece once at `at`: one buffer source into the layer's bus. */
  _play(piece, dest, at) {
    const src = this.ctx.createBufferSource();
    src.buffer = piece;
    src.connect(dest);
    src.onended = () => src.disconnect?.();
    src.start(at);
  }

  /** Start a looping piece at `at`, `offset` seconds into it, coming round
   *  every `length` seconds. It has a gain of its own so that it can stop
   *  mid-note (a new tune, the music turned off) without a click. */
  _loopOn(name, piece, dest, at, offset, length) {
    const src = this.ctx.createBufferSource(), g = this.ctx.createGain();
    src.buffer = piece;
    src.loop = true;
    src.loopStart = 0;
    src.loopEnd = length;
    src.connect(g); g.connect(dest);
    src.onended = () => { src.disconnect?.(); g.disconnect?.(); };
    src.start(at, offset);
    this._loops[name] = { src, g };
  }

  _loopOff(name, now) {
    const loop = this._loops[name];
    if (!loop) return;
    this._loops[name] = null;
    loop.g.gain.setTargetAtTime(0, now, 0.015);
    loop.src.stop(now + 0.15);
  }
}
