// Lightweight synthesised sound effects (no audio files). Created lazily on the
// first user gesture (browser autoplay policy). Fully guarded so it no-ops in
// headless/no-Web-Audio environments. Listens on the EventBus for 'sfx' names
// plus 'levelup'/'achievement'.
import { AmbienceBed, ambienceMix } from './ambience.js';
import { ACTION_SOUNDS } from './actionSounds.js';
import { ABILITY_SOUNDS, ELEMENT_SOUNDS, HURT_SOUNDS, IMPACT_SOUNDS, impactCrit } from './combatSounds.js';
import { RegionMusic } from './regionMusic.js';
import { MoodLayers, noteBossDown, noteDuck, noteFight } from './adaptiveMusic.js';
import { musicTheme } from './musicThemes.js';
import { isPianoKey, Piano } from './piano.js';
import { spatialMix, reverbWet, muffleHz, OPEN_HZ } from './spatial.js';
import { GRAPHICS_KEY, initialGraphics } from '../render/phonePerformance.js';
import { phoneDevice } from '../render/deviceProfile.js';

const MUTE_KEY = 'singaporescape:muted';
const MUSIC_KEY = 'singaporescape:music';
const VOLUME_KEY = 'singaporescape:volume';
const AMBIENCE_KEY = 'singaporescape:ambience';
// Separate levels for the sound effects and the background music (the owner's
// ask), each 0..1 under the overall volume.
const SFX_VOL_KEY = 'singaporescape:sfxVolume';
const MUSIC_VOL_KEY = 'singaporescape:musicVolume';
const MASTER = 0.16;
const MUSIC_VOL = 0.5; // relative to master
const MUSIC_UPDATE_MS = 120;

// ---- Shaping the sounds of a fight ----
// A busy auto battle asked for 10 to 50 sounds a second: a swing and a hit on
// every beat, up to 18 hits in one instant from an Archer's arrows, an ability
// whoop every second, all at one fixed pitch. So: the shortest gap (seconds)
// between two starts of the same sound. Anything sooner would only pile on to
// the one already ringing, so it is skipped.
const GAP = { atk: 0.09, hit: 0.075, crit: 0.5, die: 0.07, hurt: 0.14, spec: 0.3, pickup: 0.15,
  droprare: 0.3, dropepic: 0.4, swish: 0.09, gather: 0.06, clang: 0.06, eat: 0.1, click: 0.03,
  make: 0.1, footstep: 0.09, interact: 0.09, journey: 0.2, ui: 0.045,
  avoid: 0.14, ultimate: 0.4, boss: 0.35, windup: 0.3, faith: 0.4, interrupt: 0.2, ready: 0.3, bless: 0.25 };
// Roughly how long each sound rings (default 0.15s), to count the voices sounding at once.
const RING = { die: 0.25, spec: 0.3, hurt: 0.18, droprare: 0.4, dropepic: 0.6, bossdie: 0.8, roar: 0.6,
  level: 0.45, achievement: 0.5, travel: 0.3, journey: 0.35, make: 0.23, interact: 0.22,
  windup: 0.3, faith: 0.39, boss: 0.36, ultimate: 0.34 };
// The everyday sounds of a fight: the first dropped when the mix is full, and a
// touch quieter while auto battle runs things. Kills, crits and drops never are.
const ROUTINE = new Set(['atk', 'hit', 'swish', 'pickup', 'gather', 'clang', 'make', 'footstep', 'avoid']);
const MAX_VOICES = 6;
// However busy the fight: at most this many sounds ringing at once, and at most
// SAME_MAX of any one kind. The payoffs (KEEP) always sound.
const MAX_LIVE = 14;
const SAME_MAX = 4;
const KEEP = new Set(['die', 'crit', 'bossdie', 'roar', 'droprare', 'dropepic', 'level', 'achievement']);
const AUTO_LEVEL = 0.8;
const PITCH_JITTER = 0.045;   // ±4.5%: no two repeats alike, none out of tune
// The sounds that repeat through a fight get the nudge; chimes and fanfares stay put.
const JITTERED = new Set([...ROUTINE, 'crit', 'die', 'hurt', 'spec']);
// Kills in quick succession lift the kill's pop up a major pentatonic (a combo),
// back to the root after a pause.
const COMBO_STEPS = [1, 9 / 8, 5 / 4, 3 / 2, 5 / 3, 2, 9 / 4, 5 / 2];
const COMBO_WINDOW = 2.5;
// Rounder stand-ins for the buzzy waves the weapon sounds were written with.
const SOFT_WAVE = { square: 'triangle', sawtooth: 'triangle' };
const ABILITY_GROUP = {
  dodge: 'avoid', block: 'avoid', ultimate: 'ultimate', boss: 'boss', windup: 'windup',
  faith: 'faith', interrupt: 'interrupt', ready: 'ready', bless: 'bless',
};

// ---- A sense of place (spatial.js) ----
// Panners for sounds that come from somewhere, made once and taken in turn:
// enough that a sound still ringing is rarely moved by a newer one.
const PANNERS = 8;
const REVERB_SECONDS = 1.6;
// The echo is only connected while something can be heard through it: it rests
// this long after the last sound starts (the sound, then the echo's tail).
const ECHO_REST = 3;
const TIER_CHECK = 5;   // seconds between looks at the device's tier (see lowAudioTier)

// ---- Sounds made once, played many times ----
// A busy fight made about 54 audio nodes a second: every blow built its own
// oscillators, filters and gains. Now each recipe (the tones and noise bursts a
// sound is made of) is rendered once into a buffer the first time it is heard,
// and from then on a sound is one buffer source into a reused voice, which sets
// its level and pan. That first time it plays live while its buffer renders.
const KEPT = 48;          // rendered recipes kept; the least recently heard go first
const KEPT_LOW = 24;      // ...on the low tier
const NOISE_TAKES = 3;    // takes of a recipe with noise in it, so repeats aren't one frozen copy
const TAKE_GAP = 0.02;    // seconds of silence between the takes in one buffer
const CENTRE_VOICES = 12; // reused voices for centred sounds (placed ones go through the panners)
// A fresh offline context builds its own wave tables for its oscillators the
// first time it makes one (about a millisecond for a sine, more for a
// triangle), which cost far more than rendering the short sound itself. So
// the renders asked for close together share one context, made in a quiet
// moment (an idle callback, or a short timer where there is none) rather than
// in the very frame that plays the sound. Without a page (the tests) each is
// rendered at once, on its own, as before.
const BATCH_MOST = 8;     // recipes rendered in one context at most
const BATCH_WAIT = 250;   // ms an idle callback may wait before it runs anyway
const BATCH_TIMER = 60;   // ms the timer waits where there are no idle callbacks

const clamp01 = (v) => Math.max(0, Math.min(1, Number(v) || 0));
const recipeFor = (table, key) => Object.hasOwn(table, key) ? table[key] : undefined;

export const LEVEL_GAP_AUTO = 4;   // seconds between level-up chimes on auto battle

/** The low tier, where both echo rooms are left out and fewer rendered sounds
 *  are kept: the game's Low or Battery saver graphics (as saved on this
 *  device, the way main.js reads it), or a small phone (navigator.deviceMemory
 *  of 4 GB or less, as island-ground.js judges it). */
export function lowAudioTier(win = globalThis.window) {
  try {
    if (win?.navigator?.deviceMemory <= 4) return true;
    const desktop = !phoneDevice(win);
    const preset = initialGraphics(!desktop, desktop ? GRAPHICS_KEY + ':desktop' : GRAPHICS_KEY, desktop);
    return preset === 'low' || preset === 'battery';
  } catch { return false; }
}

// One tone and one noise burst, built the same way whether they play now or are
// rendered into a buffer. play() sets the pitch nudge (pf) and the level.
function synthTone(ctx, to, t, freq, dur, type, vol, slideTo, attack, pf) {
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq * pf, t);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo * pf), t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(Math.max(0.0001, vol), t + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(to);
  o.start(t); o.stop(t + dur + 0.03);
}

/** A stretch `seconds` long of the shared noise buffer from `offset`, fading
 *  straight from `vol` to silence, optionally shaped around a cutoff. */
function synthNoise(ctx, to, t, buf, offset, seconds, vol, cutoff, filter) {
  const s = ctx.createBufferSource(); s.buffer = buf;
  const g = ctx.createGain();
  // A straight fade from `vol` to silence over the burst: the same decaying
  // envelope the old per-burst buffers had baked in.
  g.gain.setValueAtTime(vol, t);
  g.gain.linearRampToValueAtTime(0, t + seconds);
  const f = cutoff ? noiseFilter(ctx, cutoff, filter) : null;
  s.connect(g);
  if (f) { g.connect(f); f.connect(to); } else g.connect(to);
  s.start(t, offset, seconds);
}

function noiseFilter(ctx, freq, type) {
  if (typeof ctx.createBiquadFilter !== 'function') return null;
  const f = ctx.createBiquadFilter();
  f.type = type;
  f.frequency.value = freq;
  f.Q.value = type === 'bandpass' ? 1.2 : 0.5;
  return f;
}

export class Sfx {
  constructor(bus) {
    this.bus = bus;
    this.ctx = null;
    this._paused = false;
    this._musicTimer = this._ambTimer = null;
    this.master = null;
    this.musicGain = null;
    this.sfxGain = null;           // every sound effect goes through this, so its own slider sets them all
    this.music = null;
    this.musicSource = null;      // set by main: () => the current region name
    this.mood = null;             // the fight layers and moments under the tune (adaptiveMusic.js), made on unlock
    // Set by main: (out) => fills out with { alive, fighting, boss, hp, dialogue,
    // night, town }. Without it the tune just plays, as before.
    this.moodSource = null;
    this._moodIn = { alive: true, fighting: false, boss: false, hp: 1, dialogue: false, night: 0, town: false };
    this.muted = this._loadMuted();
    this.volume = this._loadVolume();   // 0..1, scales everything
    this.musicOn = this._loadMusic();
    this.sfxVolume = this._loadLevel(SFX_VOL_KEY);
    this.musicVolume = this._loadLevel(MUSIC_VOL_KEY);
    this.ambienceOn = this._loadAmbience();
    this.amb = null;               // the region sound beds (ambience.js), made on unlock
    this.ambienceSource = null;    // set by main: () => ({ zone, night })
    this.autoSource = null;        // set by main: () => is auto battle on?
    this.combo = 0;                // kills in quick succession (see 'die')
    // Set by main: (out) => fills out with { x, y, halfW, zone, under }: where
    // the hero stands (tiles), half the screen's width (tiles), the region and
    // whether they are underwater. Without it every sound stays centred and dry.
    this.listenerSource = null;
    this._ear = { x: 0, y: 0, halfW: 12, zone: null, under: false };
    this._mix = { pan: 0, gain: 1 };
    this._out = null;              // where the sound being made goes (a panner), or null for the centre
    this.sfxIn = null;             // effects enter here: the underwater muffle, then the sfx gain and the echo
    this.panners = [];
    this._space = { wet: -1, hz: -1 };
    // Optional, set by main: () => is the game on its low graphics tier now
    // (Low, Battery saver, or Automatic stepped down)? lowAudioTier() is
    // always asked as well, so the low tier works without it.
    this.lowTierSource = null;
    this._low = null; this._tierAt = -Infinity;
    this._wetOn = false;           // is the echo connected (see _echo)?
    this._echoUntil = -Infinity;
    // Sounds made once (see _voice): the recipe being recorded, the rendered
    // ones by what they are made of, and the reused voices they play through.
    this._recording = false;
    this._parts = []; this._nParts = 0;
    this._kept = new Map();
    this._pool = null;
    this._pan = 0;
    this._Offline = null;          // the browser's OfflineAudioContext, found on unlock
    this._renderFails = 0;
    this._randomState = (Date.now() >>> 0) || 1;
    bus.on('sfx', (n, at) => this.play(n, at));
    // Many levels at once (a big batch, a boss) chime once, not once per level;
    // and on auto battle, where a new hero levels up almost every second, the
    // chime comes at most once every LEVEL_GAP_AUTO seconds so it stays a treat.
    bus.on('levelup', () => {
      if (this._paused) return;
      const now = this.ctx?.currentTime ?? 0;
      const gap = this.autoSource?.() ? LEVEL_GAP_AUTO : 0.25;
      if (this.ctx && now - (this._lastLevel ?? -1) < gap) return;
      this._lastLevel = now;
      this.play('level');
      // The tune dips under the chime; not on auto battle, where a chime every
      // few seconds would make the music pump.
      if (this.mood && !this.autoSource?.()) noteDuck(this.mood.state, now, 1.1);
    });
    bus.on('achievement', () => this.play('achievement'));
    // The music's moments (adaptiveMusic.js): a blow starts the fight layers
    // at once, a boss falling ends a boss fight with a sting, and a finished
    // quest gets a short sting of its own with the tune dipped beneath it.
    bus.on('hit', () => { if (!this._paused && this.mood) noteFight(this.mood.state, this.ctx.currentTime); });
    bus.on('kill', (k) => {
      if (!this._paused && k?.boss && this.mood && noteBossDown(this.mood.state, this.ctx.currentTime)) this._sting('victory', 2.2);
    });
    bus.on('chat', (m) => { if (this.mood && /^Quest complete\b/.test(m?.text || '')) this._sting('quest', 1.6); });
    // A boss's entrance (game/cinematics.js) gets a sting of its own under the
    // banner; the boss layers follow once the fight starts.
    bus.on('bossIntro', () => this._sting('boss', 1.6));
  }

  // All audio variation uses its own stream so sound and mute cannot change
  // gameplay rolls. An instance keeps its stream across unlocks and toggles.
  _random() {
    let state = this._randomState;
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;
    this._randomState = state;
    return (state >>> 0) / 0x100000000;
  }

  /** Create / resume the AudioContext — must be called from a user gesture. */
  unlock() {
    if (this._paused) return;
    if (this.ctx?.state === 'closed') this._forgetGraph();
    if (this.ctx) return this._resumeAudio();
    const AC = typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext);
    if (!AC) return;
    try {
      const ctx = this.ctx = new AC();
      this._Offline = window.OfflineAudioContext || window.webkitOfflineAudioContext || null;
      // Safari may interrupt the context for a call, Siri or a route change
      // without blurring the page. Never run the music schedulers in silence.
      ctx.addEventListener?.('statechange', () => {
        if (ctx !== this.ctx) return;
        if (ctx.state === 'running') {
          this._autoResumeTried = false;
          if (!this._paused && !globalThis.document?.hidden) this._startAudioTimers();
          return;
        }
        this._stopAudioTimers();
        if (ctx.state === 'closed') this._forgetGraph();
        else if (!this._paused && !globalThis.document?.hidden && !this._autoResumeTried) {
          this._autoResumeTried = true;
          // An OS interruption can leave resume pending until audio is free.
          // If autoplay is restricted, the next touch retries via unlock().
          this._resumeAudio();
        }
      });
      this.master = this.ctx.createGain();
      this.master.gain.value = this.muted ? 0 : MASTER * this.volume;
      this.master.connect(this.ctx.destination);
      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.value = this._musicLevel();
      this.musicGain.connect(this.master);
      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.value = this.sfxVolume;
      this.sfxGain.connect(this.master);
      this._buildSpace();
      this._startMusic();
      this._startAmbience();
      this._resumeAudio();
    } catch {
      const broken = this.ctx;
      this._forgetGraph();
      try { broken?.close?.()?.catch?.(() => {}); } catch { /* already closed */ }
    }
  }

  _stopAudioTimers() {
    if (this._musicTimer !== null) clearInterval(this._musicTimer);
    if (this._ambTimer !== null) clearInterval(this._ambTimer);
    this._musicTimer = this._ambTimer = null;
  }

  // A closed context is final. Drop references to all of its nodes and
  // clock-based cooldowns so a subsequent user gesture can create a fresh
  // graph with the same volume settings and no duplicate listeners.
  _forgetGraph() {
    this._stopAudioTimers();
    this.ctx = this.master = this.musicGain = this.sfxGain = null;
    this._piano = this._noiseBuf = this.music = this.mood = this.amb = null;
    this._out = this.sfxIn = this.ambIn = this.reverb = this.wetSend = null;
    this.panners.length = 0;
    this._space.wet = this._space.hz = -1;
    this._wetOn = false; this._echoUntil = -Infinity;
    this._low = null; this._tierAt = -Infinity;
    this._kept?.clear(); this._pool = null; this._Offline = null; this._renderFails = 0; this._queue = null;
    this._ringEnd = this._ringKind = null;
    this._last = this._lastKill = this._lastLevel = this._lastPick = null;
    this._autoResumeTried = false;
  }

  /** Pause the sound graph and its schedulers until the page is active again. */
  setPaused(paused) {
    if (paused === this._paused) return;
    this._paused = paused;
    // Queue the resume even if the browser has not yet reported the suspend.
    // Visibility can change twice before the audio thread sees either request.
    if (!paused) return this._resumeAudio(true);
    this._stopAudioTimers();
    if (this.ctx?.state === 'closed') return;
    const suspension = this.ctx?.suspend?.();
    return suspension?.catch(() => {});
  }

  _resumeAudio(force = false) {
    const ctx = this.ctx;
    if (!ctx || this._paused || ctx.state === 'closed') return;
    if (!force && ctx.state === 'running') { this._startAudioTimers(); return; }
    let resume;
    try { resume = ctx.resume?.(); } catch { return; }
    if (!resume) { this._startAudioTimers(); return; }
    return resume.then(() => {
      if (this.ctx === ctx) this._startAudioTimers();
    }).catch(() => {});   // a later user gesture can retry if the browser requires one
  }

  _startAudioTimers() {
    if (this._paused || !this.ctx || (this.ctx.state && this.ctx.state !== 'running')) return;
    if (this.music && this._musicTimer === null) {
      this._musicTick();
      this._musicTimer = setInterval(() => this._musicTick(), MUSIC_UPDATE_MS);
    }
    if (this.amb && this._ambTimer === null) {
      // The beds glide between levels on their own.
      this._ambTick();
      this._ambTimer = setInterval(() => this._ambTick(), 1000);
    }
  }

  // ---------------- A sense of place (see spatial.js) ----------------
  /** The fixed graph behind every effect, made once on unlock: a low-pass
   *  (open, until you dive) into the sfx gain, an echo sent from it (not on
   *  the low tier), a muffle for the ambience, and a few panners. Each part is
   *  skipped where the browser (or a test's pretend audio) lacks it, leaving
   *  the plain route. */
  _buildSpace() {
    const ctx = this.ctx;
    const lowpass = (to) => {
      const f = ctx.createBiquadFilter();
      f.type = 'lowpass'; f.frequency.value = OPEN_HZ; f.Q.value = 0.5;
      f.connect(to);
      return f;
    };
    try {
      if (typeof ctx.createBiquadFilter === 'function') {
        this.sfxIn = lowpass(this.sfxGain);
        this.ambIn = lowpass(this.master);
      }
      if (!this._lowTier(ctx.currentTime)) this._buildEcho();
      if (typeof ctx.createStereoPanner === 'function') {
        for (let i = 0; i < PANNERS; i++) {
          const p = ctx.createStereoPanner();
          p.connect(this.sfxIn || this.sfxGain);
          this.panners.push(p);
        }
      }
    } catch { /* keep whatever was built; the rest stays on the plain route */ }
    this._spaceTick();
  }

  /** The room's echo: a convolver fed by a send from the muffle. The send is
   *  only connected while sounds are playing (_echo, _echoTick), so the
   *  convolver rests between fights. */
  _buildEcho() {
    const ctx = this.ctx;
    if (this.reverb || !this.sfxIn || typeof ctx.createConvolver !== 'function') return;
    try {
      const reverb = ctx.createConvolver();
      reverb.buffer = this._impulse();
      const send = ctx.createGain();
      send.gain.value = Math.max(0, this._space.wet);
      this.sfxIn.connect(send);
      reverb.connect(this.sfxGain);
      this.reverb = reverb; this.wetSend = send;
    } catch { /* no echo: the effects stay dry */ }
  }

  /** Is this device on the low tier (lowAudioTier, or the game says so)?
   *  Looked at again every few seconds, so a change of graphics is followed. */
  _lowTier(now) {
    if (this._low !== null && now - this._tierAt < TIER_CHECK) return this._low;
    this._tierAt = now;
    let low = lowAudioTier();
    try { low ||= !!this.lowTierSource?.(); } catch { /* the device's own tier stands */ }
    return (this._low = low);
  }

  /** A sound is starting: connect the echo if it is resting (never on the low tier). */
  _echo(now) {
    this._echoUntil = now + ECHO_REST;
    if (this._wetOn || !this.wetSend || this._lowTier(now)) return;
    try { this.wetSend.connect(this.reverb); this._wetOn = true; } catch { /* stays dry */ }
  }

  /** On the music's timer: rest the echo once nothing has gone through it for
   *  longer than its tail, and build it if the tier has gone up since unlock. */
  _echoTick(now) {
    if (!Number.isFinite(now)) return;
    const low = this._lowTier(now);
    if (!low && !this.reverb && this.sfxIn) this._buildEcho();
    if (!this._wetOn || now < this._echoUntil) return;
    try { this.wetSend.disconnect(); } catch { /* already apart */ }
    this._wetOn = false;
  }

  /** A short room's echo, synthesised once: two channels of noise dying away
   *  quickly, softened as it fades (walls swallow the highs first). */
  _impulse() {
    const sr = this.ctx.sampleRate, n = Math.floor(sr * REVERB_SECONDS);
    const buf = this.ctx.createBuffer(2, n, sr);
    for (let c = 0; c < 2; c++) {
      const d = buf.getChannelData(c);
      let lp = 0;
      for (let i = 0; i < n; i++) {
        const t = i / sr;
        const soft = 0.25 + 0.7 * (t / REVERB_SECONDS);   // the later, the duller
        lp += (this._random() * 2 - 1 - lp) * (1 - soft);
        d[i] = lp * Math.exp(-t * 3.4) * (t < 0.012 ? t / 0.012 : 1);
      }
    }
    return buf;
  }

  /** Where the hero is now (fills this._ear); false if nobody has said. */
  _hear() {
    if (!this.listenerSource) return false;
    try { this.listenerSource(this._ear); return true; } catch { return false; }
  }

  /** Follow the place you're in: its echo, and the muffle while underwater.
   *  Only touches the nodes when the answer changes. */
  _spaceTick() {
    if (!this.ctx || !this._hear()) return;
    const wet = reverbWet(this._ear.zone, this._ear.under), hz = muffleHz(this._ear.under);
    const t = this.ctx.currentTime;
    if (wet !== this._space.wet) {
      this._space.wet = wet;
      this.wetSend?.gain.setTargetAtTime(wet, t, 0.5);
    }
    if (hz !== this._space.hz) {
      this._space.hz = hz;
      // Ducking under is quick; surfacing clears a touch more slowly.
      const tc = hz < OPEN_HZ ? 0.08 : 0.25;
      this.sfxIn?.frequency.setTargetAtTime(hz, t, tc);
      this.ambIn?.frequency.setTargetAtTime(hz, t, tc);
    }
  }

  /** Aim the sound about to be made at `at` (anything with tile x and y):
   *  a pan (this._pan) and a level from where it is next to the hero. Near
   *  ones, and sounds with no place, stay centred exactly as before. */
  _place(at) {
    this._out = null;
    if (!at || !this.panners.length || !Number.isFinite(at.x) || !Number.isFinite(at.y) || !this._hear()) return;
    const ear = this._ear, mix = spatialMix(at.x - ear.x, at.y - ear.y, ear.halfW, this._mix);
    this._vf *= mix.gain;
    if (Math.abs(mix.pan) >= 0.02) this._pan = mix.pan;
  }

  // ---------------- Region ambience (see ambience.js) ----------------
  _startAmbience() {
    if (!this.ctx || this.amb) return;
    try { this.amb = new AmbienceBed(this.ctx, this.ambIn || this.master, () => this._random()); } catch { this.amb = null; return; }
  }

  _ambTick() {
    if (this._paused) return;
    const src = this.amb && this.ambienceSource && this.ambienceSource();
    if (!src) return;
    this.amb.set(ambienceMix(src.zone, src.night), this.ambienceOn ? 1 : 0);
  }

  toggleAmbience() {
    this.ambienceOn = !this.ambienceOn;
    try { localStorage.setItem(AMBIENCE_KEY, this.ambienceOn ? '1' : '0'); } catch { /* ignore */ }
    this._ambTick();
    return this.ambienceOn;
  }
  _loadAmbience() { try { return localStorage.getItem(AMBIENCE_KEY) !== '0'; } catch { return true; } }

  // ---------------- Region soundtrack ----------------
  _startMusic() {
    if (!this.ctx || this.music) return;
    // The fight layers render their pieces once too (adaptiveMusic.js).
    try { this.mood = new MoodLayers(this.ctx, this.musicGain, () => this._random(), this._Offline); } catch { this.mood = null; }
    this.music = new RegionMusic(this.ctx, this.mood?.input || this.musicGain, musicTheme);
  }

  _musicTick() {
    if (this._paused || this.ctx?.state !== 'running') return;
    this._echoTick(this.ctx.currentTime);
    this._spaceTick();   // the echo and muffle follow you at the music's pace
    if (!this.musicSource) return;
    const audible = this.musicOn && !this.muted && this.volume > 0 && this.musicVolume > 0;
    // The tune's room echo is left out on the low tier, like the effects' one,
    // and the fight layers keep fewer rendered pieces there.
    if (Number.isFinite(this.ctx.currentTime)) {
      const low = this._lowTier(this.ctx.currentTime);
      this.music.roomAllowed = !low;
      if (this.mood) this.mood.lowTier = low;
    }
    this.music.update(this.musicSource(), audible);
    if (!this.mood || !this.moodSource) return;
    try {
      this.moodSource(this._moodIn);
      this.mood.update(this._moodIn, this.music.active, audible);
      this.music.thin = this.mood.mix.thin;   // town at night: the picking pattern rests
    } catch { /* the tune carries on as written */ }
  }

  /** A short sting in the current tune's key, with the tune dipped beneath it. */
  _sting(kind, duck) {
    if (this._paused || !this.mood || this.muted || !this.musicOn || this.ctx?.state !== 'running') return;
    noteDuck(this.mood.state, this.ctx.currentTime, duck);
    try { this.mood.sting(kind, this.music?.active?.score, 0.12); } catch { /* no sting */ }
  }

  toggleMusic() {
    this.musicOn = !this.musicOn;
    try { localStorage.setItem(MUSIC_KEY, this.musicOn ? '1' : '0'); } catch { /* ignore */ }
    if (this.musicGain) this.musicGain.gain.value = this._musicLevel();
    return this.musicOn;
  }
  /** The music's gain: off, or its share of the overall volume times its own slider. */
  _musicLevel() { return this.musicOn ? MUSIC_VOL * this.musicVolume : 0; }

  /** The sound effects' own volume (0..1), under the overall volume. */
  setSfxVolume(v) {
    this.sfxVolume = clamp01(v);
    try { localStorage.setItem(SFX_VOL_KEY, String(this.sfxVolume)); } catch { /* ignore */ }
    if (this.sfxGain) this.sfxGain.gain.value = this.sfxVolume;
  }
  /** The background music's own volume (0..1), under the overall volume. */
  setMusicVolume(v) {
    this.musicVolume = clamp01(v);
    try { localStorage.setItem(MUSIC_VOL_KEY, String(this.musicVolume)); } catch { /* ignore */ }
    if (this.musicGain) this.musicGain.gain.value = this._musicLevel();
  }
  _loadLevel(key) {
    try { const v = parseFloat(localStorage.getItem(key)); return Number.isFinite(v) ? clamp01(v) : 1; } catch { return 1; }
  }
  _loadMusic() { try { return localStorage.getItem(MUSIC_KEY) !== '0'; } catch { return true; } }

  setMuted(m) {
    this.muted = m;
    this._saveMuted(m);
    if (this.master) this.master.gain.value = m ? 0 : MASTER * this.volume;
  }

  setVolume(v) {
    this.volume = Math.max(0, Math.min(1, v));
    try { localStorage.setItem(VOLUME_KEY, String(this.volume)); } catch { /* ignore */ }
    if (this.master) this.master.gain.value = this.muted ? 0 : MASTER * this.volume;
  }
  _loadVolume() {
    try { const v = parseFloat(localStorage.getItem(VOLUME_KEY)); return Number.isFinite(v) ? Math.max(0, Math.min(1, v)) : 1; } catch { return 1; }
  }
  toggle() { this.setMuted(!this.muted); return this.muted; }

  /** Strike a key on the existing, gesture-unlocked audio context. */
  playPiano(midi, durationSeconds) {
    if (this._paused || !isPianoKey(midi) || !this.ctx || !this.sfxGain || this.muted || this.volume <= 0 || this.sfxVolume <= 0) return false;
    if (this.ctx.state !== 'running') {
      if (this.ctx.state !== 'suspended' || typeof navigator === 'undefined' || !navigator.userActivation?.isActive) return false;
      this.unlock(); // A real key or tap can resume the context and schedule its first note together.
    }
    try {
      if (this._piano?.ctx !== this.ctx) this._piano = new Piano(this.ctx, this.sfxGain);
      return this._piano.play(midi, durationSeconds);
    } catch { return false; }
  }

  // play() sets this._pf (a small random pitch nudge) and this._vf (a level) for
  // the sound it is making; every tone and burst of that sound shares them.
  // While play() takes a recipe down (this._recording), a tone or a burst is
  // only noted, at its level within the sound; _voice then plays the lot.
  _tone(freq, dur, type = 'sine', t0 = 0, vol = 1, slideTo = null, attack = 0.006) {
    if (this._recording) { this._part('t', freq, dur, type, t0, vol * (this._vf ?? 1), slideTo, attack); return; }
    if (!this.ctx) return;
    synthTone(this.ctx, this._out || this.sfxIn || this.sfxGain || this.master, this.ctx.currentTime + t0,
      freq, dur, type, vol * (this._vf ?? 1), slideTo, attack, this._pf || 1);
  }

  /** A burst of noise, optionally shaped around a cutoff or centre frequency. */
  _noise(dur, vol = 0.4, t0 = 0, cutoff = 0, filter = 'lowpass') {
    if (this._recording) { this._part('n', cutoff, dur, filter, t0, vol * (this._vf ?? 1), null, 0); return; }
    if (!this.ctx) return;
    const [buf, offset, seconds] = this._noiseStretch(dur);
    synthNoise(this.ctx, this._out || this.sfxIn || this.sfxGain || this.master, this.ctx.currentTime + t0,
      buf, offset, seconds, vol * (this._vf ?? 1), cutoff, filter);
  }

  /** The shared noise buffer, and a random stretch of it `dur` long:
   *  [buffer, offset, seconds]. */
  _noiseStretch(dur) {
    const sr = this.ctx.sampleRate;
    const n = Math.max(1, Math.floor(sr * dur));
    // One second of white noise, made once. Each burst plays a stretch of it
    // from a random point, rather than filling a fresh buffer with random
    // numbers for every hit and kill (several a second in a big fight).
    if (!this._noiseBuf || this._noiseBuf.length < n) {
      const buf = this.ctx.createBuffer(1, Math.max(sr, n), sr);
      const d = buf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = this._random() * 2 - 1;
      this._noiseBuf = buf;
    }
    const len = this._noiseBuf.length;
    return [this._noiseBuf, Math.floor(this._random() * Math.max(1, len - n)) / sr, n / sr];
  }

  /** Note one tone ('t') or noise burst ('n') of the recipe being taken down.
   *  The part objects are reused from sound to sound. */
  _part(k, f, d, w, t0, v, s, a) {
    const parts = this._parts || (this._parts = []);
    const p = parts[this._nParts] || (parts[this._nParts] = {});
    this._nParts++;
    p.k = k; p.f = f; p.d = d; p.w = w; p.t0 = t0; p.v = v; p.s = s; p.a = a;
  }

  /** Each weapon kind's attack sound, made from a few short tones and bursts
   *  of noise (no sound files). Quick weapons are light and high, heavy ones low
   *  and thumping, bows twang, guns pop and spells shimmer. */
  _weapon(type) {
    // Swung several times a second, so square and saw waves come out as rounder
    // triangles and the noise is taken off its hissy top.
    const T = (f, d, w, t0, v, s) => this._tone(f, d, SOFT_WAVE[w] || w, t0, v, s), N = (d, v, t0) => this._noise(d, v, t0, 4200);
    switch (type) {
      case 'dagger': N(0.03, 0.12); T(1500, 0.05, 'sine', 0, 0.1, 700); break;
      case 'kerambit': N(0.03, 0.12); T(1400, 0.04, 'sine', 0, 0.1, 700); T(1700, 0.04, 'sine', 0.05, 0.08, 800); break;
      case 'claws': N(0.025, 0.14); N(0.025, 0.12, 0.045); N(0.025, 0.1, 0.09); T(2200, 0.03, 'triangle', 0, 0.05, 1400); break;
      case 'scimitar': N(0.06, 0.14); T(1100, 0.07, 'sine', 0, 0.12, 450); break;
      case 'sword': N(0.07, 0.15); T(900, 0.08, 'sine', 0, 0.12, 300); T(1900, 0.06, 'triangle', 0.03, 0.06); break;
      case 'katana': N(0.04, 0.16); T(2100, 0.06, 'sine', 0, 0.12, 700); T(3000, 0.08, 'triangle', 0.02, 0.05); break;
      case 'longsword': N(0.1, 0.16); T(700, 0.13, 'sine', 0, 0.13, 240); T(1500, 0.08, 'triangle', 0.05, 0.05); break;
      case '2h_sword': N(0.15, 0.2); T(480, 0.18, 'sine', 0, 0.16, 140); break;
      case 'parang': N(0.06, 0.2); T(320, 0.08, 'square', 0.02, 0.12, 110); break;
      case 'battleaxe': N(0.08, 0.2); T(240, 0.1, 'square', 0.03, 0.16, 80); break;
      case 'halberd': N(0.12, 0.17); T(520, 0.12, 'sine', 0, 0.12, 180); T(200, 0.08, 'square', 0.08, 0.12, 80); break;
      case 'spear': N(0.05, 0.14); T(520, 0.08, 'triangle', 0, 0.14, 1200); break;
      case 'mace': N(0.06, 0.22); T(140, 0.1, 'square', 0, 0.2, 60); break;
      case 'warhammer': N(0.1, 0.26); T(95, 0.16, 'sawtooth', 0, 0.22, 40); break;
      case 'toya': T(340, 0.06, 'triangle', 0, 0.2); T(260, 0.07, 'triangle', 0.05, 0.16); break;
      case 'knuckles': N(0.03, 0.2); T(170, 0.05, 'square', 0, 0.14, 80); N(0.03, 0.14, 0.09); T(240, 0.04, 'triangle', 0.09, 0.1, 120); break;   // a quick one-two thump
      case 'monk_gloves': N(0.05, 0.16); T(210, 0.07, 'triangle', 0, 0.14, 110); break;   // a soft, heavy slap
      case 'cane': T(760, 0.04, 'triangle', 0, 0.16); T(980, 0.05, 'triangle', 0.04, 0.12); break;
      case 'whip': N(0.025, 0.3); T(2600, 0.04, 'sine', 0.02, 0.12, 900); break;
      case 'fan': N(0.1, 0.08); T(600, 0.12, 'sine', 0, 0.1, 950); break;
      case 'shortbow': T(460, 0.1, 'triangle', 0, 0.18, 320); N(0.03, 0.06); break;
      case 'longbow': T(280, 0.18, 'triangle', 0, 0.2, 190); N(0.04, 0.07); break;
      case 'crossbow': T(1300, 0.02, 'square', 0, 0.1); N(0.04, 0.16, 0.02); T(170, 0.08, 'square', 0.02, 0.14, 90); break;
      case 'pistol': N(0.05, 0.3); T(320, 0.05, 'square', 0, 0.16, 90); break;
      case 'rifle': N(0.13, 0.36); T(150, 0.13, 'sawtooth', 0, 0.2, 40); break;
      case 'shuriken': T(1800, 0.06, 'sine', 0, 0.1, 2700); N(0.03, 0.06); break;
      case 'chakram': T(700, 0.12, 'triangle', 0, 0.12, 1150); T(1150, 0.08, 'triangle', 0.06, 0.06, 700); break;
      case 'staff': T(660, 0.14, 'sine', 0, 0.12, 990); T(1320, 0.1, 'triangle', 0.04, 0.05); break;
      case 'wand': T(1200, 0.08, 'triangle', 0, 0.1, 1800); T(2400, 0.06, 'sine', 0.03, 0.04); break;
      case 'orb': T(330, 0.18, 'sine', 0, 0.14, 440); T(660, 0.14, 'sine', 0.04, 0.05); break;
      case 'censer': T(2600, 0.03, 'triangle', 0, 0.06); T(3100, 0.03, 'triangle', 0.04, 0.05); N(0.12, 0.1, 0.05); T(180, 0.16, 'sine', 0.05, 0.12, 320); break;   // the chain clinks, the fire whooms
      case 'wok': T(720, 0.10, 'triangle', 0, 0.12, 490); T(1460, 0.09, 'sine', 0.025, 0.08, 910); break;
      case 'casting_rod': T(875, 0.10, 'sine', 0, 0.13, 360); N(0.035, 0.07, 0.05); break;
      case 'thread_spool': T(570, 0.08, 'sine', 0, 0.11, 1160); T(1240, 0.05, 'triangle', 0.055, 0.07); break;
      case 'workbook': N(0.06, 0.08); T(860, 0.11, 'sine', 0.03, 0.11, 1280); break;
      case 'delivery_bag': N(0.05, 0.15); T(160, 0.09, 'triangle', 0.02, 0.14, 100); break;
      case 'clipboard': T(205, 0.09, 'triangle', 0, 0.19, 105); N(0.045, 0.12); T(1440, 0.025, 'triangle', 0.025, 0.06); break;
      case 'patrol_baton': T(315, 0.07, 'triangle', 0, 0.2, 138); N(0.035, 0.095); break;
      case 'service_carbine': N(0.075, 0.28); T(220, 0.075, 'triangle', 0, 0.14, 76); break;
      case 'folding_umbrella': N(0.085, 0.11); T(445, 0.063, 'triangle', 0.032, 0.12, 180); break;
      case 'rescue_hose': N(0.17, 0.16); T(480, 0.15, 'sine', 0, 0.09, 260); break;
      case 'first_aid_kit': N(0.075, 0.06); T(740, 0.10, 'sine', 0.025, 0.10, 1050); break;
      case 'service_spanner': T(820, 0.09, 'triangle', 0, 0.15, 430); N(0.04, 0.11); break;
      case 'steering_wheel': T(210, 0.10, 'triangle', 0, 0.18, 96); N(0.062, 0.12); break;
      case 'barber_shears': T(1480, 0.026, 'triangle', 0, 0.13, 970); N(0.035, 0.095, 0.018); break;
      case 'flower_basket': N(0.11, 0.07); T(940, 0.12, 'sine', 0.025, 0.08, 1420); break;
      case 'rescue_net': N(0.13, 0.12); T(460, 0.10, 'triangle', 0.03, 0.055, 265); break;
      case 'selfie_stick': T(1320, 0.05, 'square', 0, 0.06, 1800); N(0.03, 0.08); break;   // a shutter click
      case 'flash_camera': N(0.018, 0.15); N(0.026, 0.11, 0.033); T(1480, 0.037, 'triangle', 0.011, 0.055, 1000); break;
      case 'calculator': T(1560, 0.035, 'square', 0, 0.05); T(1760, 0.035, 'square', 0.05, 0.05); break;   // two key beeps
      case 'open_house_sign': T(290, 0.09, 'triangle', 0, 0.17, 130); N(0.05, 0.12, 0.01); break;   // a board's hollow thwack
      case 'laser_pointer': T(1900, 0.03, 'sine', 0, 0.05, 2500); T(900, 0.07, 'sine', 0.03, 0.04, 1300); break;   // a click and a hum
      case 'signal_paddle': N(0.024, 0.067); T(660, 0.07, 'triangle', 0.015, 0.084); T(880, 0.09, 'sine', 0.058, 0.06); break;
      case 'parking_coupon_book': N(0.022, 0.095); N(0.055, 0.13, 0.019); T(355, 0.055, 'triangle', 0.035, 0.064, 210); break;
      case 'laptop': N(0.025, 0.06); T(1180, 0.03, 'square', 0, 0.04); T(990, 0.05, 'sine', 0.035, 0.06, 1500); break;   // a key clack and a slide whoosh
      case 'kettlebell': N(0.07, 0.17); T(130, 0.12, 'triangle', 0.02, 0.2, 70); break;   // a heavy thud
      case 'unarmed': N(0.04, 0.18); T(200, 0.05, 'square', 0, 0.1, 100); break;
      default: N(0.08, 0.16); T(900, 0.08, 'sine', 0, 0.12, 300);   // the old swish
    }
  }

  /** Make a sound. `at` (optional) is where in the world it comes from (tile
   *  x and y, e.g. the monster struck): it then pans and fades with distance. */
  play(name, at = null) {
    if (this._paused || !this.ctx || this.muted || typeof name !== 'string') return;
    if (this.ctx.state && this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;
    const [family, detail, element] = name.split(':');
    let kind = family;
    let recipe;
    if (family === 'hit' || family === 'crit') {
      recipe = recipeFor(IMPACT_SOUNDS, detail);
      // Crit-heavy volleys get a crunch at most every half-second. The same
      // monster material still sounds on the blows in between.
      if (family === 'crit' && now - (this._last?.crit ?? -Infinity) < GAP.crit) kind = 'hit';
    } else if (family === 'hurt') {
      recipe = recipeFor(HURT_SOUNDS, detail);
    } else if (family === 'ability') {
      recipe = recipeFor(ABILITY_SOUNDS, detail);
      if (!recipe) return;
      kind = recipeFor(ABILITY_GROUP, detail) || 'spec';
    } else if (family !== 'atk' && detail !== undefined) {
      recipe = recipeFor(ACTION_SOUNDS, name);
      if (!recipe) return;
      if (family === 'travel') kind = 'journey';
    }
    if (kind === 'hit' && now - (this._last?.crit ?? -Infinity) < 0.03) return;
    // A Pistoler's two animated hand markers can be less than 90ms apart.
    if (!this._admit(kind, now, family === 'atk' && detail === 'pistol' ? .028 : undefined)) return;
    this._pf = JITTERED.has(kind) ? 1 + (this._random() * 2 - 1) * PITCH_JITTER : 1;
    this._vf = ROUTINE.has(kind) && this.autoSource?.() ? AUTO_LEVEL : 1;
    this._pan = 0;
    try {
      if (at) this._place(at);
      // Take the recipe down at its own levels (the sound's level, this._vf,
      // goes on its voice), then play it.
      const level = this._vf;
      this._vf = 1; this._nParts = 0; this._recording = true;
      if (kind === 'atk') {
        const accent = recipeFor(ELEMENT_SOUNDS, element);
        if (accent) this._vf *= 0.77;
        this._weapon(detail);
        if (accent) {
          // The short wand release needs less accent to stay at its usual level.
          if (detail === 'wand') this._vf *= 0.58;
          accent(this);
        }
      } else if (recipe) {
        recipe(this);
        if (kind === 'crit') impactCrit(this);
      } else {
        this._sound(kind, now);
      }
      this._recording = false;
      this._vf = level;
      this._voice(now);
    } finally { this._recording = false; this._pf = 1; this._vf = 1; this._out = null; this._pan = 0; }
  }

  /** May this sound start now? Not if the same one started a moment ago; not
   *  (for an everyday sound) if the mix is already full; and, the payoffs
   *  aside, not beyond MAX_LIVE sounds at once or SAME_MAX of one kind. */
  _admit(kind, now, gap = GAP[kind] || 0) {
    const last = this._last || (this._last = {});
    if (now - (last[kind] ?? -Infinity) < gap) return false;
    // When each sound still ringing ends, and its kind (kept in step, in place).
    const ends = this._ringEnd || (this._ringEnd = []), kinds = this._ringKind || (this._ringKind = []);
    let live = 0, same = 0;
    for (let i = 0; i < ends.length; i++) {
      if (ends[i] <= now) continue;
      if (kinds[i] === kind) same++;
      ends[live] = ends[i]; kinds[live] = kinds[i]; live++;
    }
    ends.length = live; kinds.length = live;
    if (ROUTINE.has(kind) && live >= MAX_VOICES) return false;
    if (!KEEP.has(kind) && (live >= MAX_LIVE || same >= SAME_MAX)) return false;
    ends.push(now + (RING[kind] || 0.15)); kinds.push(kind);
    last[kind] = now;
    return true;
  }

  /** Play the recipe play() just took down: from its rendered buffer when it
   *  has one, otherwise live as before (the first time, while the buffer
   *  renders, or where the browser can't render ahead). */
  _voice(now) {
    if (!this._nParts) return;
    this._echo(now);
    const key = this._Offline ? this._recipeKey() : null;
    const kept = key ? this._kept.get(key) : undefined;
    if (kept?.buffer && this._playKept(kept, now)) {
      // Heard again: last in line to be forgotten.
      this._kept.delete(key); this._kept.set(key, kept);
      this._counts().fromBuffer++;
      return;
    }
    this._counts().live++;
    if (this._pan) {
      const p = this.panners[this._rr('pan', this.panners.length)];
      this._panTo(p, now);
      this._out = p;
    }
    for (let i = 0; i < this._nParts; i++) {
      const p = this._parts[i];
      if (p.k === 't') this._tone(p.f, p.d, p.w, p.t0, p.v, p.s, p.a);
      else this._noise(p.d, p.v, p.t0, p.f, p.w);
    }
    if (key && !kept) this._render(key);
  }

  /** What the recipe taken down is made of, as text: the name it is kept by. */
  _recipeKey() {
    let key = '';
    for (let i = 0; i < this._nParts; i++) {
      const p = this._parts[i];
      key += `${p.k}${p.f},${p.d},${p.w},${p.t0},${p.v},${p.s},${p.a};`;
    }
    return key;
  }

  /** Render the recipe taken down into a buffer, in the background: NOISE_TAKES
   *  takes of it back to back when it has noise in it (each its own stretch of
   *  the noise), else one. At its own levels, unnudged: the voice playing it
   *  sets the level, and the pitch nudge becomes its playback rate. It joins
   *  the queue of renders made together (see BATCH_MOST). */
  _render(key) {
    const sr = this.ctx.sampleRate;
    let end = 0, noisy = false;
    for (let i = 0; i < this._nParts; i++) {
      const p = this._parts[i];
      end = Math.max(end, p.t0 + p.d + (p.k === 't' ? 0.03 : 0));
      if (p.k === 'n') noisy = true;
    }
    const takes = noisy ? NOISE_TAKES : 1;
    const frames = Math.ceil(end * sr) + 1, stride = frames + Math.ceil(TAKE_GAP * sr);
    const kept = { buffer: null, takes, next: 0, stride: stride / sr, length: frames / sr };
    this._kept.set(key, kept);
    const most = this._lowTier(this.ctx.currentTime) ? KEPT_LOW : KEPT;
    for (const old of this._kept.keys()) {
      if (this._kept.size <= most) break;
      this._kept.delete(old);
    }
    // Copied: the part objects are reused by the next sound taken down.
    const parts = [];
    for (let i = 0; i < this._nParts; i++) parts.push({ ...this._parts[i] });
    const queue = this._queue || (this._queue = []);
    queue.push({ key, kept, parts, stride, frames: stride * takes, from: 0 });
    if (queue.length >= BATCH_MOST || !this._renderSoon()) this._renderQueued();
  }

  /** Ask for the queued renders to be made in a quiet moment. False where
   *  there is no page to wait on, and the caller renders them at once. */
  _renderSoon() {
    if (this._renderAsked) return true;
    const g = globalThis;
    if (!g.document) return false;
    const run = () => { this._renderAsked = false; this._renderQueued(); };
    try {
      if (typeof g.requestIdleCallback === 'function') g.requestIdleCallback(run, { timeout: BATCH_WAIT });
      else g.setTimeout(run, BATCH_TIMER);
    } catch { return false; }
    this._renderAsked = true;
    return true;
  }

  /** Render every queued recipe in one offline context, back to back, and
   *  give each its own stretch of the result as its buffer. */
  _renderQueued() {
    const queue = this._queue, ctx = this.ctx, Offline = this._Offline;
    this._queue = null;
    if (!queue || !ctx) return;
    // A recipe forgotten while it waited needs no render.
    const jobs = queue.filter((j) => this._kept.get(j.key) === j.kept);
    if (!jobs.length) return;
    const failed = () => {
      for (const j of jobs) j.kept.failed = true;
      // A browser that can't render ahead keeps playing every sound live.
      if (++this._renderFails >= 3) this._Offline = null;
    };
    if (!Offline) { for (const j of jobs) j.kept.failed = true; return; }
    const sr = ctx.sampleRate;
    let total = 0;
    for (const j of jobs) { j.from = total; total += j.frames; }
    try {
      const off = new Offline(1, total, sr);
      for (const j of jobs) {
        for (let take = 0; take < j.kept.takes; take++) {
          const at = (j.from + take * j.stride) / sr;
          for (const p of j.parts) {
            if (p.k === 't') synthTone(off, off.destination, at + p.t0, p.f, p.d, p.w, p.v, p.s, p.a, 1);
            else {
              const [buf, offset, seconds] = this._noiseStretch(p.d);
              synthNoise(off, off.destination, at + p.t0, buf, offset, seconds, p.v, p.f, p.w);
            }
          }
        }
      }
      const give = (j, buffer) => {
        if (j.kept.buffer) return;
        j.kept.buffer = buffer;
        this._counts().rendered++;
      };
      let finished = false;
      const done = (buffer) => {
        if (finished || !buffer) return;
        finished = true;
        if (jobs.length === 1) { give(jobs[0], buffer); return; }
        // Several at once: each gets a buffer of its own, so forgetting one
        // frees its samples without waiting for the rest of its batch.
        try {
          const data = buffer.getChannelData(0);
          for (const j of jobs) {
            const own = ctx.createBuffer(1, j.frames, sr);
            own.getChannelData(0).set(data.subarray(j.from, j.from + j.frames));
            give(j, own);
          }
        } catch { failed(); }
      };
      // Older Safari reports by event rather than a promise.
      off.oncomplete = (e) => done(e.renderedBuffer);
      off.startRendering()?.then?.(done, failed);
    } catch { failed(); }
  }

  /** Play a rendered recipe through a free voice: one buffer source, its take
   *  chosen in turn, the pitch nudge as its playback rate. False when every
   *  voice of its kind is busy, so it plays live instead. */
  _playKept(kept, now) {
    const voice = this._freeVoice(now);
    if (!voice) return false;
    const src = this.ctx.createBufferSource();
    src.buffer = kept.buffer;
    const rate = this._pf || 1;
    if (rate !== 1) src.playbackRate.value = rate;
    src.connect(voice.gain);
    // Its level and pan are only set when they differ from the last sound's
    // through it: most blows of a fight come at one level from one side, and
    // each setting is one more event on the audio thread's timeline.
    if (voice.level !== this._vf) { voice.gain.gain.setValueAtTime(this._vf, now); voice.level = this._vf; }
    if (voice.panner) this._panTo(voice.panner, now);
    const take = kept.next;
    kept.next = (take + 1) % kept.takes;
    src.start(now, take * kept.stride, kept.length);
    voice.until = now + kept.length / rate;
    return true;
  }

  /** Lean a panner to this._pan, unless it already leans that way (nothing
   *  else moves a panner, so the last setting still stands). */
  _panTo(p, now) {
    if (p.leaning === this._pan) return;
    p.pan.setValueAtTime(this._pan, now);
    p.leaning = this._pan;
  }

  /** A voice (a gain, and for a placed sound one of the panners after it)
   *  with nothing ringing through it, or null when all are busy. Voices are
   *  made as they are first needed, up to CENTRE_VOICES centred and one per
   *  panner, and reused from then on. */
  _freeVoice(now) {
    const pool = this._pool || (this._pool = { centre: [], placed: [] });
    const placed = !!this._pan, list = placed ? pool.placed : pool.centre;
    for (const v of list) if (v.until <= now) return v;
    if (list.length >= (placed ? this.panners.length : CENTRE_VOICES)) return null;
    const panner = placed ? this.panners[list.length] : null;
    const gain = this.ctx.createGain();
    gain.connect(panner || this.sfxIn || this.sfxGain || this.master);
    const voice = { gain, panner, until: -Infinity, level: NaN };
    list.push(voice);
    return voice;
  }

  /** How the sound effects have been made (for a performance check):
   *  sounds played from rendered buffers and live, recipes rendered and kept,
   *  and the samples held. */
  stats() {
    let samples = 0;
    const kept = this._kept || new Map();
    for (const k of kept.values()) samples += k.buffer?.length || 0;
    return { ...this._counts(), kept: kept.size, samples, echo: !!this._wetOn, low: !!this._low };
  }

  _counts() { return this._count || (this._count = { fromBuffer: 0, live: 0, rendered: 0 }); }

  /** The next of `n` takes of a sound, in turn. */
  _rr(kind, n) {
    const r = this._takes || (this._takes = {});
    r[kind] = ((r[kind] ?? -1) + 1) % n;
    return r[kind];
  }

  _sound(name, now) {
    const last = this._last || {};
    const sameBeat = (k) => now - (last[k] ?? -Infinity) < 0.03;
    switch (name) {
      case 'island-note-0': case 'island-note-1': case 'island-note-2':
        this._tone([262, 330, 392][Number(name.at(-1))], 0.22, 'triangle', 0, 0.12);
        break;
      case 'hit': {
        // Three takes in turn, so a run of blows doesn't machine-gun. A swing on
        // this same beat already gave the whoosh, so the hit is just its thump.
        const v = this._rr('hit', 3), body = [170, 150, 190][v];
        this._tone(body, 0.09, 'triangle', 0, 0.5, body * 0.45, 0.004);
        if (!sameBeat('atk')) this._noise(0.045, 0.2, 0, [2400, 2000, 2800][v]);
        break;
      }
      case 'crit':   // the hit's thump, deeper, with a crunchy double crack and a glint on top
        this._tone(130, 0.14, 'triangle', 0, 0.55, 50, 0.004);
        this._noise(0.035, 0.3, 0, 5000); this._noise(0.03, 0.22, 0.035, 3000);
        this._tone(2200, 0.08, 'triangle', 0.01, 0.07, 1300);
        break;
      case 'swish': this._noise(0.08, 0.16, 0, 4200); this._tone(900, 0.08, 'sine', 0, 0.12, 300); break;
      case 'die': {
        // A round, meaty thump and a short bright pop. Kills in quick succession
        // lift the pop up the scale, back to the root after a pause.
        this.combo = now - (this._lastKill ?? -Infinity) < COMBO_WINDOW ? Math.min((this.combo || 0) + 1, COMBO_STEPS.length - 1) : 0;
        this._lastKill = now;
        this._tone(118, 0.24, 'triangle', 0, 0.62, 42, 0.012);
        this._noise(0.08, 0.24, 0, 1400);
        const pop = 660 * COMBO_STEPS[this.combo];
        this._tone(pop, 0.08, 'triangle', 0.025, 0.2, pop * 1.25);
        break;
      }
      case 'bossdie':
        this._noise(0.22, 0.4); this._tone(90, 0.5, 'sawtooth', 0, 0.5, 30);
        [392, 523, 659].forEach((f, i) => this._tone(f, 0.2, 'triangle', 0.18 + i * 0.11, 0.4));
        break;
      case 'hurt': this._tone(200, 0.16, 'triangle', 0, 0.42, 80, 0.008); this._noise(0.05, 0.16, 0, 900); break;   // a muffled thud, not a buzz
      case 'roar':   // a boss's entrance: a low growl rising into a bellow
        this._noise(0.5, 0.3); this._tone(70, 0.6, 'sawtooth', 0, 0.45, 150); this._tone(105, 0.5, 'square', 0.05, 0.2, 60);
        break;
      case 'eat': this._tone(300, 0.13, 'sine', 0, 0.5, 540); break;
      // Rare drops only: a soft bell (a chime and its overtone), and a gentle run for epic ones.
      case 'droprare': this._tone(1175, 0.4, 'sine', 0, 0.26, null, 0.01); this._tone(1760, 0.28, 'sine', 0.07, 0.12, null, 0.01); break;
      case 'dropepic': [784, 1047, 1319, 1568].forEach((f, i) => this._tone(f, 0.22, 'sine', i * 0.07, 0.3, null, 0.01)); this._tone(2093, 0.4, 'sine', 0.3, 0.14, null, 0.01); break;
      case 'pickup': {
        // A soft blip, stepping through three notes; a long stream of pickups
        // fades back a little, full again after a pause.
        this._pickRun = now - (this._lastPick ?? -Infinity) < 2 ? (this._pickRun || 0) + 1 : 0;
        this._lastPick = now;
        const f = [660, 742, 825][this._rr('pickup', 3)];
        this._tone(f, 0.07, 'sine', 0, 0.3 * Math.max(0.5, 1 - this._pickRun * 0.1), f * 1.3, 0.008);
        break;
      }
      case 'gather': this._tone(470, 0.09, 'triangle', 0, 0.35, 640); break;
      case 'clang': this._noise(0.03, 0.2); this._tone(840, 0.11, 'square', 0, 0.3, 620); this._tone(1260, 0.07, 'sine', 0, 0.18); break;
      // Abilities and a monster's wind-up: a soft rising swell, still clear as a warning.
      case 'spec': this._noise(0.16, 0.2, 0, 1800); this._tone(220, 0.2, 'triangle', 0, 0.32, 560, 0.02); break;
      case 'travel': this._tone(300, 0.28, 'sine', 0, 0.4, 760); break;
      case 'level': [523, 659, 784].forEach((f, i) => this._tone(f, 0.17, 'triangle', i * 0.1, 0.55)); break;
      case 'achievement': [523, 659, 784, 1047].forEach((f, i) => this._tone(f, 0.18, 'triangle', i * 0.09, 0.55)); break;
      case 'click': this._tone(600, 0.04, 'square', 0, 0.25); break;
      default: break;
    }
  }

  _loadMuted() { try { return localStorage.getItem(MUTE_KEY) === '1'; } catch { return false; } }
  _saveMuted(m) { try { localStorage.setItem(MUTE_KEY, m ? '1' : '0'); } catch { /* ignore */ } }
}
