// How the island dresses up for a festival (the calendar is src/game/festivals.js).
//   strings  lanterns, pelita and ketupat lights, oil-lamp lights, bunting or
//            fairy lights strung between bamboo poles and lamp posts round the
//            Kampong Glam plaza, Chinatown's square and the Marina Bay boulevard
//   ground   kolam patterns and little clay oil lamps (Deepavali), pelita on
//            bamboo stakes (Hari Raya), flat on the ground under everything
//   lights   one soft pool of light a string (and a lamp) at night, handed to
//            the night's light pass (lighting.js) so the decorations glow
//   sky      fireworks: over the bay on National Day week, island-wide on New
//            Year's Eve, only after dark and only for the first few minutes of it
// Nothing is drawn, and nothing is worked out, when no festival is on.
//
// The pictures are painted stickers (assets/world/fest-<name>.webp, FEST_ART in
// festivalart.js, sizes in world px at 1x): fest-diya 25x15, fest-pelita 16x40,
// fest-pole-<red|gold|green|orange> 12x48, fest-kolam(-2, -3) 56x36 (flat),
// fest-lantern-<red|orange|pink|yellow|teal> 17x24, fest-bulb-<colour> 10x12,
// fest-ketupat 12x17, fest-flag-<red|white> 10x11 and fest-flame 8x11, which
// is stretched each frame to flicker on the lamps' wicks. The twinkle and glow
// stay in code on top. festivalart.js keeps its code drawings for while a
// picture loads and for the headless tests.
//
// Low graphics keeps the baked pictures but stills them, drops the halos and
// the lamps' extra pools of light, and cuts the fireworks to a handful of
// sparks; reduced motion stills them and leaves the fireworks out.
import { TILE } from '../config.js';
import { fireworksTonight } from '../game/festivals.js';
import { motionOK } from './juice.js';
import { INK, drawArt, drawGlow, wickOf } from './festivalart.js';
import { FIREWORK_ART } from './fxart.js';

const HANG = 32;        // how high (px above the tile's middle) a string is tied
const SAG = 0.16;       // how far a string dips, as a share of its length

// Where the decorations go (legacy tile coordinates; world.authoredTile moves
// them onto the geographic map). Each loop is a ring of tie points: `L` marks
// a lamp post already standing there (no pole drawn), others get a bamboo pole.
// The rings follow each square's flower border, so the paths stay clear.
const PLACES = {
  kampong: {
    ring: [[46, 46, 'L'], [51, 46], [56, 46], [60, 46], [65, 46], [70, 46, 'L'], [70, 50], [70, 53], [70, 57], [70, 61],
      [70, 64, 'L'], [65, 64], [60, 64], [56, 64], [51, 64], [46, 64, 'L'], [46, 61], [46, 57], [46, 53], [46, 50]],
    // Deepavali's kolam on the open paving of the plaza.
    kolam: [[52, 55], [64, 56], [58, 61]],
  },
  chinatown: {
    ring: [[75, 47, 'L'], [79, 47], [84, 47], [88, 47], [92, 47, 'L'], [92, 51], [92, 56], [92, 60], [92, 64, 'L'],
      [88, 64], [84, 64], [79, 64], [75, 64, 'L'], [75, 60], [75, 56], [75, 51]],
    kolam: [],
  },
  bay: {
    // The boulevard's two rows of lamps: strung lamp to lamp, no poles needed.
    rows: [[[178, 128], [185, 128], [192, 128], [199, 128], [206, 128]], [[178, 147], [185, 147], [192, 147], [199, 147], [206, 147]]],
    kolam: [],
  },
};

// Which places each look dresses (Chinatown for the Chinese festivals, the bay
// for the national and city-wide ones), the colours of its lights and what
// stands on the ground.
const LOOKS = {
  lanterns: { places: ['kampong', 'chinatown'], hang: 'lantern', colours: ['#e8483f'], light: [255, 120, 90], finial: '#f5c542', ground: null },
  moon: { places: ['kampong', 'chinatown'], hang: 'lantern', colours: ['#f7a541', '#f49ac1', '#ffd55a', '#7fd1c7', '#e8483f'], light: [255, 196, 120], finial: '#ffd55a', ground: null },
  pelita: { places: ['kampong'], hang: 'bulb', colours: ['#5fc488', '#ffd35c'], ketupat: true, light: [255, 214, 120], finial: '#3fae5a', ground: 'pelita', pool: 1.3 },
  diya: { places: ['kampong'], hang: 'bulb', colours: ['#ffa64d', '#ffd45c', '#f7737f'], light: [255, 176, 90], finial: '#ff9f1c', ground: 'diya', pool: 1.3 },
  bunting: { places: ['kampong', 'bay'], hang: 'flag', colours: ['#e0393e', '#ffffff'], light: [255, 236, 220], finial: '#e0393e', ground: null },
  fairy: { places: ['kampong', 'bay'], hang: 'fairy', colours: ['#ff6f73', '#5fcf95', '#ffd24d', '#6cb6ff'], light: [255, 226, 170], finial: '#ffd23f', ground: null, pool: 1.3 },
  goldfairy: { places: ['kampong', 'bay'], hang: 'fairy', colours: ['#ffe29a', '#fff6dd', '#ffd23f'], light: [255, 236, 190], finial: '#ffd23f', ground: null, pool: 1.3 },
};
const lookFor = (f) => LOOKS[f.id === 'new_year' ? 'goldfairy' : f.look];

// Fireworks are seen from these regions on National Day week ('bay').
const BAY_VIEW = new Set(['Marina Bay', 'Gardens by the Bay', 'Sentosa Beach', 'Changi Coast', 'Kampong Glam', 'Chinatown']);
const SHOW = [0.8, 0.12];   // the night's first stretch (day phase: 0.75 dusk .. 0 midnight .. 0.25 dawn)
const inShow = (phase) => phase >= SHOW[0] || phase < SHOW[1];
const MAX_SPARKS = 360;
// The painted bursts (assets/fx/firework-1..6.webp, FX-3): one opens out and
// fades where each shell breaks, behind its sparks. Loaded the first time a
// show starts; until then (and headless) the sparks alone draw the show.
const FW_PICS = FIREWORK_ART.length, PIC_LIFE = 1.3;
const _fwPics = [];
function fireworkPic(i) {
  if (typeof Image === 'undefined') return null;
  let img = _fwPics[i];
  if (!img) { img = _fwPics[i] = new Image(); img.src = `assets/fx/${FIREWORK_ART[i]}.webp`; }
  return img.complete && img.naturalWidth ? img : null;
}
const FW_COLOURS = { bay: ['#ff4d4d', '#ffffff', '#ff8a8a', '#ffe08a'], sky: ['#ffd23f', '#ff5a8a', '#5ad1ff', '#9dff7a', '#ffffff', '#c58aff'] };

/** The decorations for `world`, worked out once a world: spans (pairs of tie
 *  points in world px) and poles, by place. */
const layouts = new WeakMap();
export function festivalLayout(world) {
  let lay = layouts.get(world);
  if (lay) return lay;
  const at = (x, y) => { const t = world.authoredTile?.({ x, y }) || { x, y }; return { x: t.x, y: t.y }; };
  const tie = ([x, y, kind]) => { const t = at(x, y); return { tx: t.x, ty: t.y, x: t.x * TILE + TILE / 2, y: t.y * TILE + TILE / 2, lamp: kind === 'L' }; };
  lay = {};
  for (const [name, P] of Object.entries(PLACES)) {
    const spans = [], poles = [];
    if (P.ring) {
      const ties = P.ring.map(tie);
      ties.forEach((a, i) => { spans.push([a, ties[(i + 1) % ties.length]]); if (!a.lamp) poles.push(a); });
    }
    for (const row of P.rows || []) {
      const ties = row.map((p) => tie([p[0], p[1], 'L']));
      for (let i = 0; i + 1 < ties.length; i++) spans.push([ties[i], ties[i + 1]]);
    }
    // A span too long on this map (the two ends landed apart) is left out.
    const kept = spans.filter(([a, b]) => Math.hypot(a.tx - b.tx, a.ty - b.ty) <= 9);
    // Where oil lamps stand: two a string, a step in from the flower border
    // toward the square's middle, so the beds don't hide them.
    let cx = 0, cy = 0;
    for (const [a] of kept) { cx += a.tx; cy += a.ty; }
    cx /= kept.length || 1; cy /= kept.length || 1;
    const feet = [];
    for (const [a, b] of kept) for (const u of [0.33, 0.67]) {
      const tx = a.tx + (b.tx - a.tx) * u, ty = a.ty + (b.ty - a.ty) * u;
      const d = Math.hypot(cx - tx, cy - ty) || 1, fx = tx + (cx - tx) / d * 1.1, fy = ty + (cy - ty) / d * 1.1;
      feet.push({ tx: fx, ty: fy, x: fx * TILE + TILE / 2, y: fy * TILE + TILE / 2 });
    }
    lay[name] = { spans: kept, poles, feet, kolam: P.kolam.map(tie) };
  }
  layouts.set(world, lay);
  return lay;
}

/** The point `t` (0..1) along a sagging string from a to b (world px, tie height included). */
function along(a, b, t, out) {
  const len = Math.hypot(b.x - a.x, b.y - a.y);
  out.x = a.x + (b.x - a.x) * t;
  out.y = a.y + (b.y - a.y) * t - HANG + 4 * t * (1 - t) * len * SAG;
  return out;
}

export class FestivalFx {
  constructor() {
    this.sparks = [];      // the fireworks' particles, reused
    this.shells = [];      // shells on their way up
    this.flashes = [];     // where shells have just burst
    this.pics = [];        // the painted bursts opening out (FX-3)
    this._next = 0;        // ms until the next shell
    this._pt = { x: 0, y: 0 };
    this.drawn = 0;        // spans drawn last frame (for tests)
  }

  /** The festival on now (game.festivals caches it a minute), or null. */
  festival(game) { return game.festivals?.current?.() || null; }

  _spansIn(game, look, x0, y0, x1, y1, fn) {
    const lay = festivalLayout(game.world);
    for (const place of look.places) {
      const L = lay[place];
      if (!L) continue;
      for (const s of L.spans) {
        const [a, b] = s;
        if (Math.max(a.tx, b.tx) < x0 || Math.min(a.tx, b.tx) > x1 || Math.max(a.ty, b.ty) < y0 || Math.min(a.ty, b.ty) > y1) continue;
        fn(s, L);
      }
    }
  }

  /** The lamp spots of the look's places in view (tile box), each to `fn`. */
  _feetIn(game, look, x0, y0, x1, y1, fn) {
    const lay = festivalLayout(game.world);
    for (const place of look.places) for (const p of lay[place]?.feet || []) {
      if (p.tx >= x0 && p.tx <= x1 && p.ty >= y0 && p.ty <= y1) fn(p);
    }
  }

  /** Flat decorations on the ground (under everything): kolam and clay oil lamps. */
  drawGround(ctx, game, x0, y0, x1, y1, ox, oy, t, low) {
    const f = this.festival(game);
    if (!f || f.look !== 'diya') return;
    const look = lookFor(f);
    const lay = festivalLayout(game.world);
    for (const place of look.places) (lay[place]?.kolam || []).forEach((k, i) => {
      if (k.tx < x0 - 2 || k.tx > x1 + 2 || k.ty < y0 - 2 || k.ty > y1 + 2) return;
      drawArt(ctx, 'kolam', k.x - ox, k.y - oy, i % 3);   // each spot its own design
    });
    const flick = !low && motionOK(game);
    const glow = !game.lowFx && !game.fxTrim;   // halos: graphics, not motion
    const wick = wickOf('diya');
    this._feetIn(game, look, x0 - 1, y0 - 1, x1 + 1, y1 + 1, (p) => {
      const x = p.x - ox, y = p.y - oy;
      drawArt(ctx, 'diya', x, y);
      lampFlame(ctx, x + wick[0], y + wick[1], flick ? flicker(t, x) : 1, glow, '#ffb347');
    });
  }

  /** Poles and strings, pushed into the renderer's depth-sorted drawables
   *  (`ctxOf` gives the canvas they draw on when their turn comes). */
  collect(game, ctxOf, x0, y0, x1, y1, ox, oy, t, low, out) {
    this.drawn = 0;
    const f = this.festival(game);
    if (!f) return;
    const look = lookFor(f), sway = !low && motionOK(game), glow = !game.lowFx && !game.fxTrim;
    const lay = festivalLayout(game.world);
    for (const place of look.places) for (const p of lay[place]?.poles || []) {
      if (p.tx < x0 - 1 || p.tx > x1 + 1 || p.ty < y0 - 1 || p.ty > y1 + 2) continue;
      out.push({ sortY: p.ty + 0.3, z: 1, draw: () => drawArt(ctxOf(), 'pole', p.x - ox, p.y - oy, look.finial, HANG) });
    }
    // Hari Raya's pelita stand upright on their stakes, so they sort like props.
    if (look.ground === 'pelita') this._feetIn(game, look, x0 - 1, y0 - 1, x1 + 1, y1 + 1, (p) => {
      out.push({ sortY: p.ty + 0.2, z: 1, draw: () => {
        const ctx = ctxOf(), x = p.x - ox, y = p.y - oy + 6;
        const wick = wickOf('pelita');
        drawArt(ctx, 'pelita', x, y);
        lampFlame(ctx, x + wick[0], y + wick[1], sway ? flicker(t, x) : 1, glow, '#ffd36a');
      } });
    });
    this._spansIn(game, look, x0 - 2, y0 - 2, x1 + 2, y1 + 3, ([a, b]) => {
      this.drawn++;
      out.push({ sortY: Math.max(a.ty, b.ty) + 0.45, z: 1, draw: () => this._string(ctxOf(), a, b, ox, oy, look, t, sway, glow) });
    });
  }

  _string(ctx, a, b, ox, oy, look, t, sway, halo) {
    const p = this._pt, len = Math.hypot(b.x - a.x, b.y - a.y);
    // The cord: a plain navy ink line, like the painted strings.
    ctx.beginPath();
    for (let i = 0; i <= 12; i++) { along(a, b, i / 12, p); if (i) ctx.lineTo(p.x - ox, p.y - oy); else ctx.moveTo(p.x - ox, p.y - oy); }
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.strokeStyle = INK; ctx.lineWidth = 1.3; ctx.stroke();
    // (Bulbs are big enough to read on a phone, so they hang a little further apart.)
    const gap = look.hang === 'lantern' ? 26 : look.hang === 'flag' ? 13 : 15;
    const n = Math.max(2, Math.round(len / gap));
    for (let i = 1; i < n; i++) {
      const u = i / n;
      along(a, b, u, p);
      const x = p.x - ox, y = p.y - oy, seed = a.x * 0.37 + i * 1.7;
      const col = look.colours[(i + (a.tx | 0)) % look.colours.length];
      if (look.hang === 'lantern') {
        drawArt(ctx, 'lantern', x + (sway ? Math.sin(t * 0.0021 + seed) * 1.3 : 0), y, col);
        if (halo) drawGlow(ctx, x, y + 10.5, 12, col, 0.22);
      } else if (look.hang === 'flag') {
        // Narrower where the string runs away from us (in half-pixel steps, so few bakes).
        drawArt(ctx, 'flag', x, y - 0.5, col, Math.round((3.8 * Math.abs((b.x - a.x) / (len || 1)) + 1.6) * 2) / 2);
      } else if (look.ketupat && i % 3 === 0) drawArt(ctx, 'ketupat', x, y - 0.5);
      else {
        drawArt(ctx, 'bulb', x, y - 0.5, col);
        // Fairy lights twinkle in their glow; the bulb itself stays crisp.
        const k = look.hang === 'fairy' && sway ? 0.5 + 0.5 * Math.sin(t * 0.005 + seed * 2.3) : 0.75;
        if (halo) drawGlow(ctx, x, y + 5.5, 9, col, 0.25 + 0.4 * k);
      }
    }
  }

  /** Soft pools of light for the night pass: one under the middle of each
   *  string in view, so the lanterns and lights glow and warm the ground. */
  lights(game, x0, y0, x1, y1, add) {
    const f = this.festival(game);
    if (!f) return;
    const look = lookFor(f), pool = look.pool || 1;
    let n = 0;
    this._spansIn(game, look, x0 - 2, y0 - 2, x1 + 2, y1 + 2, ([a, b]) => {
      if (n++ >= 14) return;
      add((a.x + b.x) / 2, (a.y + b.y) / 2 - 6, 64 * pool, look.light, Math.min(1, 0.8 * pool));
    });
    // The oil lamps and pelita on the ground warm the paving round them too:
    // every other one, a capped few, and none in low graphics.
    if (!look.ground || game.lowFx || game.fxTrim) return;
    let k = 0;
    this._feetIn(game, look, x0 - 1, y0 - 1, x1 + 1, y1 + 1, (p) => {
      if (k++ % 2 || k > 16) return;
      add(p.x, p.y - (look.ground === 'pelita' ? 22 : 4), 40, look.light, 0.85);
    });
  }

  /** Fireworks across the sky (screen px), after the night layer so they glow. */
  drawSky(ctx, game, vw, vh, dt, low) {
    const f = this.festival(game);
    const kind = f && fireworksTonight(f);
    const phase = game.dayPhase ? game.dayPhase() : 0.5;
    const on = !!kind && inShow(phase) && motionOK(game) && (kind === 'sky' || BAY_VIEW.has(game.currentZoneName));
    if (!on && !this.sparks.length && !this.shells.length && !this.flashes.length && !this.pics.length) return;
    const s = Math.min(0.05, dt / 1000);
    if (on) {
      this._next -= dt;
      if (this._next <= 0) {
        this._next = (low ? 2600 : 900) + Math.random() * (low ? 2400 : 1400);
        const cols = FW_COLOURS[kind];
        this.shells.push({ x: vw * (0.15 + Math.random() * 0.7), y: vh, vy: -vh * (0.75 + Math.random() * 0.25), top: vh * (0.12 + Math.random() * 0.22),
          col: cols[Math.floor(Math.random() * cols.length)], col2: cols[Math.floor(Math.random() * cols.length)] });
      }
    }
    ctx.save();
    ctx.lineCap = 'round';
    for (let i = this.shells.length - 1; i >= 0; i--) {
      const sh = this.shells[i];
      sh.y += sh.vy * s;
      ctx.globalAlpha = 0.9; ctx.strokeStyle = '#ffe9b0'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(sh.x, sh.y); ctx.lineTo(sh.x, sh.y + 9); ctx.stroke();
      if (sh.y <= sh.top) { this._burst(sh, low ? 14 : 30); this.shells.splice(i, 1); }
    }
    // Each burst's first moment: a soft round flash where it breaks.
    for (const b of this.flashes) {
      b.age += s;
      if (b.age >= 0.3) continue;
      ctx.globalAlpha = 0.35 * (1 - b.age / 0.3);
      ctx.fillStyle = b.col;
      ctx.beginPath(); ctx.arc(b.x, b.y, 16 + b.age * 90, 0, Math.PI * 2); ctx.fill();
    }
    if (this.flashes.length) this.flashes = this.flashes.filter((b) => b.age < 0.3);
    // Each painted burst opens quickly, then fades as its sparks fall.
    for (const b of this.pics) {
      b.age += s;
      const img = b.age < PIC_LIFE ? fireworkPic(b.i) : null;
      if (!img) continue;
      const k = b.age / PIC_LIFE, sz = b.size * (0.35 + 0.65 * Math.min(1, k * 2.4));
      ctx.globalAlpha = Math.min(1, (1 - k) * 1.8);
      ctx.drawImage(img, b.x - sz / 2, b.y - sz / 2, sz, sz);
    }
    if (this.pics.length) this.pics = this.pics.filter((b) => b.age < PIC_LIFE);
    let w = 0;
    const sp = this.sparks;
    for (let i = 0; i < sp.length; i++) {
      const p = sp[i];
      p.age += s;
      if (p.age >= p.life) continue;
      p.vx *= 0.985; p.vy = p.vy * 0.985 + 26 * s;
      p.x += p.vx * s; p.y += p.vy * s;
      const k = 1 - p.age / p.life;
      ctx.globalAlpha = Math.min(1, k * 1.6);
      if (low) { ctx.fillStyle = p.col; ctx.fillRect(p.x - 1.6, p.y - 1.6, 3.2, 3.2); } else {
        // A short streak behind each spark, with a white-hot head early on.
        ctx.strokeStyle = p.col; ctx.lineWidth = 2.4;
        ctx.beginPath(); ctx.moveTo(p.x - p.vx * 0.09, p.y - p.vy * 0.09); ctx.lineTo(p.x, p.y); ctx.stroke();
        if (k > 0.6) { ctx.fillStyle = '#ffffff'; ctx.fillRect(p.x - 1, p.y - 1, 2, 2); }
      }
      sp[w++] = p;
    }
    sp.length = w;
    ctx.restore();
  }

  _burst(sh, n) {
    this.flashes.push({ x: sh.x, y: sh.y, col: sh.col, age: 0 });
    if (this.pics.length < 8) this.pics.push({ x: sh.x, y: sh.y, i: Math.floor(Math.random() * FW_PICS), size: 110 + Math.random() * 60, age: 0 });
    for (let i = 0; i < n && this.sparks.length < MAX_SPARKS; i++) {
      const a = (i / n) * Math.PI * 2 + Math.random() * 0.2, v = 70 + Math.random() * 40;
      this.sparks.push({ x: sh.x, y: sh.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, age: 0, life: 1.1 + Math.random() * 0.6, col: i % 3 ? sh.col : sh.col2 });
    }
  }
}

/** A flame's height (1 = still) as it flickers. */
const flicker = (t, x) => 0.86 + 0.14 * Math.sin(t * 0.011 + x * 0.7) + 0.05 * Math.sin(t * 0.027 + x);

/** A lamp's flame on its wick, stretched by `k`, with its halo on top. */
function lampFlame(ctx, x, y, k, glow, col) {
  drawArt(ctx, 'flame', x, y, null, null, 0.95 + 0.05 * k, k);
  if (glow) drawGlow(ctx, x, y - 4.5, 15, col, 0.3 + 0.25 * k);
}
