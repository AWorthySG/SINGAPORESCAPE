// Soft sustained tones connect the chords. The few picked notes sit in
// different places in each arrangement rather than marking a steady beat.
const PICKS = {
  still: [[], [1.5]],
  tide: [[2.65], [1.5]],
  rolling: [[0.9, 2.75], [1.65]],
  gentle: [[2.35], []],
};

/** Arrange a score into a loop of note events. Times are in seconds. */
export function compileTheme(score) {
  const beat = 60 / score.bpm;
  const bars = score.chords.length;
  const phraseDuration = bars * 4 * beat;
  const notes = [];
  let held = new Map();
  let heldBass;
  const picks = PICKS[score.pattern] || PICKS.gentle;
  const add = (time, midi, duration, velocity, voice) => {
    const note = { time: time * beat, midi, duration: duration * beat, velocity, voice };
    notes.push(note);
    return note;
  };
  for (let measure = 0; measure < bars * 2; measure++) {
    const bar = measure % bars;
    const variation = measure >= bars;
    const [bass, ...upper] = score.chords[bar];
    const start = measure * 4;
    const cadence = bar === bars - 1;
    if (heldBass?.midi === bass) heldBass.duration = (start + 3.92) * beat - heldBass.time;
    else heldBass = add(start, bass, 3.92, 0.45, 'bass');
    // Carry common tones across the bar line. The remaining notes ease into
    // their new pitch in order, like players settling into the new chord.
    const next = new Map();
    for (const [index, midi] of upper.entries()) {
      const offset = 0.16 * index;
      const previous = held.get(midi);
      if (previous) previous.duration = (start + 3.92) * beat - previous.time;
      next.set(midi, previous || add(start + offset, midi, 3.92 - offset, 0.43 - index * 0.035, 'pad'));
    }
    held = next;
    if (upper.length && !cadence) {
      const step = bar + Number(variation);
      const barPicks = picks[step % picks.length];
      for (let i = 0; i < barPicks.length; i++) {
        const slot = (step + i) % upper.length;
        add(start + barPicks[i], upper[slot], 1.05, i === 0 ? 0.30 : 0.22, 'backing');
      }
    }
    const melody = score.melody[bar] || [];
    // The return leaves one of the ornaments out of alternating bars and
    // plays the remaining melody more softly over the changed picking.
    const omit = bar % 2 ? 0 : melody.length - 1;
    for (const [index, [offset, midi, length, velocity = 0.8]] of melody.entries()) {
      if (variation && melody.length > 1 && index === omit) continue;
      add(start + offset, midi, length, velocity * (variation ? 0.79 : 1), score.lead);
    }
  }
  notes.sort((a, b) => a.time - b.time);
  return { duration: phraseDuration * 2, phraseDuration, notes };
}

// Additive voices share the same envelope shape while each partial decays at
// its own rate. Keeping upper partials quiet leaves room for effects and beds.
// Partial fields are oscillator type, frequency ratio, peak gain, decay seconds.
const VOICES = {
  keys: { attack: 0.083, sustain: 0.26, release: 1.18, parts: [
    ['sine', 1, 0.178, 0.72], ['sine', 2.002, 0.026, 0.26], ['sine', 3.007, 0.008, 0.15],
  ] },
  mallet: { attack: 0.061, sustain: 0.23, release: 0.94, parts: [
    ['sine', 1, 0.164, 0.64], ['sine', 3.01, 0.019, 0.21],
  ] },
  pluck: { attack: 0.058, sustain: 0.22, release: 0.99, parts: [
    ['sine', 1, 0.159, 0.59], ['sine', 2, 0.038, 0.25], ['sine', 3.007, 0.012, 0.16],
  ] },
  flute: { attack: 0.24, sustain: 0.66, release: 0.89, vibrato: true, parts: [
    ['sine', 1, 0.142, 0.65], ['sine', 2, 0.022, 0.34], ['sine', 3, 0.008, 0.24],
  ] },
  bell: { attack: 0.074, sustain: 0.30, release: 1.32, parts: [
    ['sine', 1, 0.152, 1.04], ['sine', 2.008, 0.024, 0.48], ['sine', 3.02, 0.009, 0.28],
  ] },
  pad: { attack: 0.82, sustain: 0.86, release: 1.6, parts: [
    ['sine', 1, 0.057, 1.4], ['sine', 1.003, 0.022, 1.4], ['sine', 2, 0.009, 0.95],
  ] },
  bass: { attack: 0.65, sustain: 0.73, release: 1.32, parts: [
    ['sine', 1, 0.093, 1.06], ['sine', 2, 0.019, 0.63],
  ] },
  backing: { attack: 0.10, sustain: 0.20, release: 1.04, parts: [
    ['sine', 1, 0.075, 0.62], ['sine', 2, 0.011, 0.24],
  ] },
};
const FLOOR = 0.0001;
const midiHz = (midi) => 440 * 2 ** ((midi - 69) / 12);

function releaseVoice(oscillator, gain, voices) {
  voices?.add(oscillator);
  oscillator.onended = () => {
    oscillator.disconnect?.();
    gain.disconnect?.();
    voices?.delete(oscillator);
  };
}

function addFluteVibrato(ctx, pitch, frequency, at, duration, end, voices) {
  const oscillator = ctx.createOscillator();
  const depth = ctx.createGain();
  oscillator.type = 'sine';
  oscillator.frequency.value = 5.1;
  depth.gain.setValueAtTime(0, at);
  depth.gain.linearRampToValueAtTime(pitch * 0.0024, at + Math.min(0.75, duration * 0.72));
  depth.gain.linearRampToValueAtTime(0, end);
  oscillator.connect(depth);
  depth.connect(frequency);
  releaseVoice(oscillator, depth, voices);
  oscillator.start(at);
  oscillator.stop(end);
}

function scheduleNote(ctx, dest, note, at, voices) {
  if (note.velocity <= 0) return;
  const preset = VOICES[note.voice] || VOICES.keys;
  const frequency = midiHz(note.midi);
  const length = note.duration;
  const releaseAt = at + length;
  const end = releaseAt + preset.release;
  const attack = Math.min(preset.attack, length * 0.33);
  for (const [index, [type, ratio, volume, decay]] of preset.parts.entries()) {
    const pitch = frequency * ratio;
    if (pitch >= ctx.sampleRate * 0.48) continue;
    const osc = ctx.createOscillator();
    const envelope = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(pitch, at);
    const peak = Math.max(FLOOR, volume * note.velocity);
    const sustain = Math.max(FLOOR, peak * preset.sustain);
    const decayAt = at + Math.min(length, attack + decay);
    const level = envelope.gain;
    level.setValueAtTime(FLOOR, at);
    level.linearRampToValueAtTime(peak, at + attack);
    level.exponentialRampToValueAtTime(sustain, decayAt);
    level.setValueAtTime(sustain, releaseAt);
    level.linearRampToValueAtTime(FLOOR, end);
    osc.connect(envelope);
    envelope.connect(dest);
    releaseVoice(osc, envelope, voices);
    if (preset.vibrato && index === 0 && length > 0.48) addFluteVibrato(ctx, pitch, osc.frequency, at, length, end, voices);
    osc.start(at);
    osc.stop(end + 0.005);
  }
}

// A quiet, diffuse stereo tail for the score. The damped impulse uses a
// fixed seed, so a region switch or a fresh session never changes the room.
function roomSend(ctx, output) {
  if (typeof ctx.createConvolver !== 'function') return null;
  const frames = Math.ceil(ctx.sampleRate * 1.9);
  const impulse = ctx.createBuffer(2, frames, ctx.sampleRate);
  const damping = 1 - Math.exp(-2 * Math.PI * 1350 / ctx.sampleRate);
  let seed = 71;
  for (let channel = 0; channel < 2; channel++) {
    const data = impulse.getChannelData(channel);
    let filtered = 0;
    for (let i = 0; i < frames; i++) {
      seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
      filtered += damping * (seed / 2147483648 - 1 - filtered);
      const bloom = Math.min(1, 22 * i / ctx.sampleRate);
      data[i] = filtered * bloom * (1 - i / frames) ** 2.5;
    }
  }
  const room = ctx.createConvolver();
  room.buffer = impulse;
  const returnGain = ctx.createGain();
  returnGain.gain.value = 0.24;
  room.connect(returnGain);
  returnGain.connect(output);
  return room;
}

/** Render a compiled phrase with the same room used in the game. */
export function scheduleMusicNotes(ctx, dest, notes, at = 0) {
  const room = roomSend(ctx, dest);
  const input = room ? ctx.createGain() : dest;
  if (room) { input.connect(dest); input.connect(room); }
  for (const note of notes) scheduleNote(ctx, input, note, at + note.time);
}

export const REGION_DWELL_SECONDS = 0.72;
export const REGION_FADE_SECONDS = 4.6;
// How long after a note is scheduled the room can still be ringing with it:
// the longest release (the pad's) and the room's own 1.9s tail, with a margin.
const ROOM_TAIL = 1.6 + 1.9 + 0.5;
// A little over a second covers ordinary background-tab timer throttling.
// A longer stall skips missed onsets rather than playing a backlog on resume.
const LOOKAHEAD = 1.25;
const START_DELAY = 0.045;

export class RegionMusic {
  constructor(ctx, output, getTheme) {
    this.ctx = ctx;
    this.output = output;
    // The room's echo: every track feeds one send, and the send is connected
    // to the room only while there is something to carry (see _roomTick). The
    // room itself is made on first need, so the low tier never makes it.
    this.room = null;
    this.send = typeof ctx.createConvolver === 'function' ? ctx.createGain() : null;
    this.roomAllowed = true;   // set by the mixer: false on the low tier, where the tune plays dry
    this._roomOn = false;
    this._quietAt = -Infinity; // when the last note scheduled, and its echo, have died away
    this.getTheme = getTheme;
    this.cache = new WeakMap();
    this.active = null;
    this.outgoing = null;
    this.candidate = null;
    this.audible = true;
    // Set by the mixer (adaptiveMusic.js) in town at night: the picking
    // pattern rests, leaving the melody, the held chords and the bass.
    this.thin = false;
  }

  /** Called by the mixer. Audio time also freezes the phase during suspension. */
  update(zone, audible = true) {
    if (this.ctx.state && this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;
    const score = this.getTheme(zone);
    const resumed = audible && !this.audible;
    this.audible = audible;

    if (this.outgoing && (!audible || now >= this.outgoing.retireAt)) {
      this._retire(this.outgoing, now);
      this.outgoing = null;
    }
    if (!score || score === this.active?.score) {
      this.candidate = null;
    } else if (!this.active || resumed) {
      this._switch(score, now, false);
    } else {
      if (this.candidate?.score !== score) this.candidate = { score, since: now };
      if (!this.outgoing && now - this.candidate.since >= REGION_DWELL_SECONDS) this._switch(score, now, audible);
    }
    this._roomTick(now, audible);
    if (!audible) return;
    if (this.active) this._fill(this.active, now, now + LOOKAHEAD);
    if (this.outgoing) this._fill(this.outgoing, now, Math.min(now + LOOKAHEAD, this.outgoing.retireAt));
  }

  _switch(score, now, crossfade) {
    if (this.active) {
      if (crossfade) {
        const outgoing = this.active;
        // A region can change during the initial fade-in. Begin the fade at
        // its actual envelope level to avoid a jump on the outgoing bus.
        const level = Math.min(1, (now - outgoing.fadeStart) / (outgoing.fadeEnd - outgoing.fadeStart));
        outgoing.gain.gain.cancelScheduledValues?.(now);
        outgoing.gain.gain.setValueAtTime(level, now);
        outgoing.retireAt = now + REGION_FADE_SECONDS;
        outgoing.gain.gain.linearRampToValueAtTime(0, outgoing.retireAt);
        this.outgoing = outgoing;
      } else {
        this._retire(this.active, now);
      }
    }
    const music = this.cache.get(score) || compileTheme(score);
    this.cache.set(score, music);
    const gain = this.ctx.createGain();
    const fadeEnd = now + (crossfade ? REGION_FADE_SECONDS : 1.65);
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(1, fadeEnd);
    gain.connect(this.output);
    if (this.send) gain.connect(this.send);
    this.active = { score, music, gain, voices: new Set(), start: now + START_DELAY, loop: 0, index: 0, fadeStart: now, fadeEnd };
    this.candidate = null;
  }

  /** Connect the room while the tune can be heard (or is still dying away
   *  into it); rest it once it has been quiet for longer than its tail, and
   *  leave it out while roomAllowed is false. */
  _roomTick(now, audible) {
    if (!this.send) return;
    const want = this.roomAllowed && (audible || now < this._quietAt);
    if (want === this._roomOn) return;
    try {
      if (want) {
        this.room ||= roomSend(this.ctx, this.output);
        if (!this.room) { this.send = null; return; }
        this.send.connect(this.room);
      } else {
        this.send.disconnect();
      }
      this._roomOn = want;
    } catch { /* the tune plays dry */ }
  }

  _retire(track, now) {
    track.gain.disconnect?.();
    for (const oscillator of track.voices) oscillator.stop(now);
    track.voices.clear();
  }

  _fill(track, now, until) {
    const { duration, notes } = track.music;
    if (!notes.length || !(duration > 0)) return;
    const pass = Math.floor((now - track.start) / duration);
    if (pass > track.loop) {
      track.loop = pass;
      track.index = 0;
    }
    for (;;) {
      const note = notes[track.index];
      const at = track.start + track.loop * duration + note.time;
      if (at >= until) break;
      if (at >= now && !(this.thin && note.voice === 'backing')) {
        scheduleNote(this.ctx, track.gain, note, at, track.voices);
        if (at + note.duration + ROOM_TAIL > this._quietAt) this._quietAt = at + note.duration + ROOM_TAIL;
      }
      track.index++;
      if (track.index === notes.length) {
        track.index = 0;
        track.loop++;
      }
    }
  }
}
