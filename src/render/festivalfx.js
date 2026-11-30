// How the island dresses up for a festival (the calendar is src/game/festivals.js).
// Everything is drawn here, cheaply, with no art files:
//   strings  lanterns, pelita and ketupat lights, oil-lamp lights, bunting or
//            fairy lights strung between bamboo poles and lamp posts round the
//            Kampong Glam plaza, Chinatown's square and the Marina Bay boulevard
//   ground   kolam patterns and little clay oil lamps (Deepavali), pelita on
//            bamboo stakes (Hari Raya), flat on the ground under everything
//   lights   one soft pool of light a string (and a lamp) at night, handed to
//            the night's light pass (lighting.js) so the decorations glow
//   sky      fireworks: over the bay on National Day week, island-wide on New
//            Year's Eve, only after dark and only for the first few minutes of it
// Nothing is drawn, and nothing is worked out, when no festival is on. Low
// graphics keeps the decorations but stills them, drops their soft halos and
// the lamps' extra pools of light, and cuts the fireworks to a handful of
// sparks; reduced motion leaves the fireworks out.
// The oil lamps, pelita and fairy lights are drawn big and bright enough to
// read at phone scale: each flame and bulb has a soft halo behind it.
import { TILE } from '../config.js';
import { fireworksTonight } from '../game/festivals.js';
import { motionOK } from './juice.js';

const INK = '#2b2f4a', RIM = '#ffffff';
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
  lanterns: { places: ['kampong', 'chinatown'], hang: 'lantern', colours: ['#e0393e'], light: [255, 120, 90], finial: '#f5c542', ground: null },
  moon: { places: ['kampong', 'chinatown'], hang: 'lantern', colours: ['#f7a541', '#f49ac1', '#ffd55a', '#7fd1c7', '#e0393e'], light: [255, 196, 120], finial: '#ffd55a', ground: null },
  pelita: { places: ['kampong'], hang: 'bulb', colours: ['#3fae5a', '#f5c542'], ketupat: true, light: [255, 214, 120], finial: '#3fae5a', ground: 'pelita', pool: 1.3 },
  diya: { places: ['kampong'], hang: 'bulb', colours: ['#ff9f1c', '#ffd23f', '#f45b69'], light: [255, 176, 90], finial: '#ff9f1c', ground: 'diya', pool: 1.3 },
  bunting: { places: ['kampong', 'bay'], hang: 'flag', colours: ['#e0393e', '#ffffff'], light: [255, 236, 220], finial: '#e0393e', ground: null },
  fairy: { places: ['kampong', 'bay'], hang: 'fairy', colours: ['#ff5a5f', '#4cc38a', '#ffd23f', '#5aa9ff'], light: [255, 226, 170], finial: '#ffd23f', ground: null, pool: 1.3 },
  goldfairy: { places: ['kampong', 'bay'], hang: 'fairy', colours: ['#ffe29a', '#ffffff', '#ffd23f'], light: [255, 236, 190], finial: '#ffd23f', ground: null, pool: 1.3 },
};
const lookFor = (f) => LOOKS[f.id === 'new_year' ? 'goldfairy' : f.look];

// Fireworks are seen from these regions on National Day week ('bay').
const BAY_VIEW = new Set(['Marina Bay', 'Gardens by the Bay', 'Sentosa Beach', 'Changi Coast', 'Kampong Glam', 'Chinatown']);
const SHOW = [0.8, 0.12];   // the night's first stretch (day phase: 0.75 dusk .. 0 midnight .. 0.25 dawn)
const inShow = (phase) => phase >= SHOW[0] || phase < SHOW[1];
const MAX_SPARKS = 360;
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
    for (const place of look.places) for (const k of lay[place]?.kolam || []) {
      if (k.tx < x0 - 2 || k.tx > x1 + 2 || k.ty < y0 - 2 || k.ty > y1 + 2) continue;
      drawKolam(ctx, k.x - ox, k.y - oy);
    }
    const flick = !low && motionOK(game);
    const glow = !game.lowFx && !game.fxTrim;   // halos: graphics, not motion (they don't move)
    this._feetIn(game, look, x0 - 1, y0 - 1, x1 + 1, y1 + 1, (p) => {
      const x = p.x - ox, y = p.y - oy;
      drawDiya(ctx, x, y, flick ? 0.75 + 0.25 * Math.sin(t * 0.011 + x * 0.7) : 1, glow);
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
      out.push({ sortY: p.ty + 0.3, z: 1, draw: () => drawPole(ctxOf(), p.x - ox, p.y - oy, look.finial) });
    }
    // Hari Raya's pelita stand upright on their stakes, so they sort like props.
    if (look.ground === 'pelita') this._feetIn(game, look, x0 - 1, y0 - 1, x1 + 1, y1 + 1, (p) => {
      out.push({ sortY: p.ty + 0.2, z: 1, draw: () => {
        const x = p.x - ox;
        drawPelita(ctxOf(), x, p.y - oy + 6, sway ? 0.75 + 0.25 * Math.sin(t * 0.011 + x * 0.7) : 1, glow);
      } });
    });
    this._spansIn(game, look, x0 - 2, y0 - 2, x1 + 2, y1 + 3, ([a, b]) => {
      this.drawn++;
      out.push({ sortY: Math.max(a.ty, b.ty) + 0.45, z: 1, draw: () => this._string(ctxOf(), a, b, ox, oy, look, t, sway, glow) });
    });
  }

  _string(ctx, a, b, ox, oy, look, t, sway, halo) {
    const p = this._pt, len = Math.hypot(b.x - a.x, b.y - a.y);
    // The cord: a white rim under navy ink, like everything else.
    ctx.beginPath();
    for (let i = 0; i <= 12; i++) { along(a, b, i / 12, p); if (i) ctx.lineTo(p.x - ox, p.y - oy); else ctx.moveTo(p.x - ox, p.y - oy); }
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.strokeStyle = RIM; ctx.lineWidth = 2.6; ctx.stroke();
    ctx.strokeStyle = INK; ctx.lineWidth = 1.1; ctx.stroke();
    // (Bulbs are big enough to read on a phone, so they hang a little further apart.)
    const gap = look.hang === 'lantern' ? 26 : look.hang === 'flag' ? 13 : 15;
    const n = Math.max(2, Math.round(len / gap));
    for (let i = 1; i < n; i++) {
      const u = i / n;
      along(a, b, u, p);
      const x = p.x - ox, y = p.y - oy, seed = a.x * 0.37 + i * 1.7;
      const col = look.colours[(i + (a.tx | 0)) % look.colours.length];
      if (look.hang === 'lantern') drawLantern(ctx, x + (sway ? Math.sin(t * 0.0021 + seed) * 1.3 : 0), y, col);
      else if (look.hang === 'flag') drawFlag(ctx, x, y, col, (b.x - a.x) / (len || 1));
      else if (look.ketupat && i % 3 === 0) drawKetupat(ctx, x, y + 3);
      else drawBulb(ctx, x, y + 3, col, look.hang === 'fairy' && sway ? 0.65 + 0.35 * Math.sin(t * 0.005 + seed * 2.3) : 1, halo);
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
    if (!on && !this.sparks.length && !this.shells.length && !this.flashes.length) return;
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
    for (let i = 0; i < n && this.sparks.length < MAX_SPARKS; i++) {
      const a = (i / n) * Math.PI * 2 + Math.random() * 0.2, v = 70 + Math.random() * 40;
      this.sparks.push({ x: sh.x, y: sh.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, age: 0, life: 1.1 + Math.random() * 0.6, col: i % 3 ? sh.col : sh.col2 });
    }
  }
}

// ---------------- The pieces, small and in the sticker style ----------------

function outline(ctx, w = 1.2) { ctx.strokeStyle = INK; ctx.lineWidth = w; ctx.stroke(); }

/** A slim bamboo pole with a coloured knob on top (its foot on the tile's lower half). */
function drawPole(ctx, x, y, finial) {
  const top = y - HANG, foot = y + 10;
  ctx.fillStyle = RIM; ctx.fillRect(x - 3, top - 1, 6, foot - top + 2);
  ctx.beginPath(); ctx.rect(x - 1.6, top, 3.2, foot - top); ctx.fillStyle = '#c9a45c'; ctx.fill(); outline(ctx, 1);
  ctx.fillStyle = 'rgba(90,60,20,0.45)';
  for (let j = top + 9; j < foot - 2; j += 10) ctx.fillRect(x - 1.6, j, 3.2, 1);
  ctx.beginPath(); ctx.arc(x, top - 1, 2.6, 0, Math.PI * 2); ctx.fillStyle = finial; ctx.fill(); outline(ctx, 1);
}

/** A round paper lantern with gold caps and a short tassel. */
function drawLantern(ctx, x, y, col) {
  ctx.strokeStyle = INK; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 3); ctx.stroke();
  const cy = y + 8;
  ctx.beginPath(); ctx.ellipse(x, cy, 6.4, 5.4, 0, 0, Math.PI * 2);
  ctx.fillStyle = col; ctx.fill(); outline(ctx, 1.2);
  ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(x - 3.5, cy - 3, 1.6, 4);
  ctx.fillStyle = '#f5c542';
  ctx.fillRect(x - 3, cy - 6.6, 6, 2); ctx.fillRect(x - 3, cy + 4.6, 6, 2);
  ctx.strokeStyle = '#f5c542'; ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.moveTo(x, cy + 6.6); ctx.lineTo(x, cy + 10); ctx.stroke();
}

/** A soft round glow behind a flame or bulb (left out in low graphics). */
function halo(ctx, x, y, r, col, k) {
  ctx.globalAlpha = 0.3 * k;
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fillStyle = col; ctx.fill();
  ctx.globalAlpha = 0.45 * k;
  ctx.beginPath(); ctx.arc(x, y, r * 0.6, 0, Math.PI * 2); ctx.fill();
  ctx.globalAlpha = 1;
}

/** A round light bulb on the string, with a white shine (and a halo). */
function drawBulb(ctx, x, y, col, k = 1, glow = true) {
  if (glow) halo(ctx, x, y, 9, col, k);
  ctx.globalAlpha = 0.55 + 0.45 * k;
  ctx.beginPath(); ctx.arc(x, y, 4.6, 0, Math.PI * 2); ctx.fillStyle = col; ctx.fill(); outline(ctx, 1.1);
  ctx.fillStyle = '#ffffff'; ctx.fillRect(x - 2.2, y - 2.4, 1.8, 1.8);
  ctx.globalAlpha = 1;
}

/** A ketupat-shaped light, the woven diamond of Hari Raya's light-ups. */
function drawKetupat(ctx, x, y) {
  ctx.beginPath(); ctx.moveTo(x, y - 4.5); ctx.lineTo(x + 4.5, y); ctx.lineTo(x, y + 4.5); ctx.lineTo(x - 4.5, y); ctx.closePath();
  ctx.fillStyle = '#f5c542'; ctx.fill(); outline(ctx, 1);
  ctx.strokeStyle = '#3fae5a'; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(x - 2.2, y - 2.2); ctx.lineTo(x + 2.2, y + 2.2); ctx.moveTo(x + 2.2, y - 2.2); ctx.lineTo(x - 2.2, y + 2.2); ctx.stroke();
}

/** A pennant of bunting hanging from the string. */
function drawFlag(ctx, x, y, col, dir) {
  const hx = 3.6 * Math.abs(dir) + 1.4;
  ctx.beginPath(); ctx.moveTo(x - hx, y); ctx.lineTo(x + hx, y); ctx.lineTo(x, y + 8); ctx.closePath();
  ctx.fillStyle = col; ctx.fill(); outline(ctx, 1);
}

/** A clay oil lamp (diya) with its flame: a white sticker rim, then the bowl. */
function drawDiya(ctx, x, y, k, glow = true) {
  if (glow) halo(ctx, x + 3, y - 9, 17, '#ffb347', k);
  ctx.beginPath(); ctx.ellipse(x, y, 12.4, 7, 0, 0, Math.PI); ctx.lineTo(x - 12.4, y - 1.4); ctx.lineTo(x + 12.4, y - 1.4); ctx.closePath();
  ctx.fillStyle = RIM; ctx.fill();
  ctx.beginPath(); ctx.ellipse(x, y, 10.6, 5.6, 0, 0, Math.PI); ctx.lineTo(x - 10.6, y);
  ctx.fillStyle = '#c8693a'; ctx.fill(); outline(ctx, 1.3);
  ctx.fillStyle = '#e8945e'; ctx.fillRect(x - 7, y + 1.2, 8, 1.6);   // a little shine on the clay
  drawFlame(ctx, x + 3.5, y - 1.5, k * 3, 2.3);
}

/** A pelita: an oil lamp on a bamboo stake. */
function drawPelita(ctx, x, y, k, glow = true) {
  if (glow) halo(ctx, x, y - 38, 15, '#ffd36a', k);
  ctx.fillStyle = RIM; ctx.fillRect(x - 3.4, y - 30, 6.8, 31);
  ctx.beginPath(); ctx.rect(x - 1.8, y - 29, 3.6, 29); ctx.fillStyle = '#c9a45c'; ctx.fill(); outline(ctx, 1);
  ctx.fillStyle = 'rgba(90,60,20,0.45)'; ctx.fillRect(x - 1.8, y - 18, 3.6, 1); ctx.fillRect(x - 1.8, y - 8, 3.6, 1);
  ctx.fillStyle = RIM; ctx.fillRect(x - 6.8, y - 37.4, 13.6, 9.6);
  ctx.beginPath(); ctx.rect(x - 5.4, y - 36, 10.8, 6.8); ctx.fillStyle = '#3fae5a'; ctx.fill(); outline(ctx, 1.2);
  drawFlame(ctx, x, y - 36.5, k * 2, 1.7);
}

/** A flame `k` times the base height (and `w` times its width). */
function drawFlame(ctx, x, y, k, w = 1) {
  const h = 4.2 * k, hw = 2.2 * w;
  ctx.beginPath(); ctx.moveTo(x, y - h); ctx.quadraticCurveTo(x + hw, y - 0.5, x, y); ctx.quadraticCurveTo(x - hw, y - 0.5, x, y - h);
  ctx.fillStyle = '#ffcf4a'; ctx.fill();
  ctx.strokeStyle = '#ff8a2a'; ctx.lineWidth = w > 1 ? 1.1 : 0.8; ctx.stroke();
  if (w > 1) {   // a white-hot heart in the big flames
    ctx.beginPath(); ctx.ellipse(x, y - h * 0.32, hw * 0.35, h * 0.22, 0, 0, Math.PI * 2); ctx.fillStyle = '#fff6d0'; ctx.fill();
  }
}

/** A kolam: a ring of petals in rice-flour white and bright colours round a dotted centre. */
function drawKolam(ctx, x, y) {
  ctx.save();
  ctx.translate(x, y); ctx.scale(1, 0.62);   // lying flat on the paving
  const petal = (r, n, col, len, wid) => {
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      ctx.beginPath(); ctx.ellipse(Math.cos(a) * r, Math.sin(a) * r, len, wid, a, 0, Math.PI * 2);
      ctx.fillStyle = col; ctx.fill(); ctx.strokeStyle = 'rgba(43,47,74,0.55)'; ctx.lineWidth = 1; ctx.stroke();
    }
  };
  ctx.beginPath(); ctx.arc(0, 0, 25, 0, Math.PI * 2); ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.fill();
  petal(17, 12, '#f45b69', 6, 3.2);
  petal(10, 8, '#ffd23f', 5, 2.8);
  ctx.beginPath(); ctx.arc(0, 0, 5, 0, Math.PI * 2); ctx.fillStyle = '#7b4fd6'; ctx.fill();
  ctx.fillStyle = '#ffffff';
  for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2; ctx.beginPath(); ctx.arc(Math.cos(a) * 22.5, Math.sin(a) * 22.5, 1.3, 0, Math.PI * 2); ctx.fill(); }
  ctx.beginPath(); ctx.arc(0, 0, 25, 0, Math.PI * 2); ctx.strokeStyle = '#ff9f1c'; ctx.lineWidth = 1.6; ctx.stroke();
  ctx.restore();
}
