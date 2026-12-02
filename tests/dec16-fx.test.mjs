// Art batch Dec-Batch-16 (TG-1, TG-2, UM-1, HX-1, SP-3, CL-2, GD-3, GD-4): the
// painted boss warnings, cast and healer effects, ground markers, element
// hits, Light and Flame medallions, the censer chain and the ground details.
// Each registry stays in lock-step with its files, and every painted piece is
// drawn once its picture has loaded, with the canvas version kept while it
// loads (and in the other tests, which have no `Image`).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

// Pictures that report themselves loaded (at a size by name) or not, on demand.
const made = [];
let loaded = false;
const SIZES = { 'fx-heal-tether': [512, 512], 'fx-cast-bar': [300, 60], 'ui-aim-arrow': [160, 65], 'censer-link': [8, 12], 'censer-link_edge': [4, 12],
  'censer-chain': [8, 39], 'censer-hook': [10, 14] };
globalThis.Image = class {
  constructor() { made.push(this); this.complete = true; }
  get naturalWidth() { return loaded ? this._size()[0] : 0; }
  get naturalHeight() { return loaded ? this._size()[1] : 0; }
  _size() { const k = (this.src || '').replace(/^.*\/(.*)\.webp$/, '$1'); return SIZES[k] || (k.startsWith('ui-') ? [160, 70] : k.startsWith('fx-cast') || k.startsWith('fx-heal') ? [512, 512] : [384, 384]); }
};

const { HAZARD_ART, BOSS_CAST_ART, CENSER_CHAIN_ART, EFFECT_ART, fxArt } = await import('../src/render/fxart.js');
const { GROUND_MARKER_ART, drawMarker, drawAimArrow } = await import('../src/render/markerart.js');
const { drawBossHazards, drawSafeZone, drawHealerMark, drawBossCast, drawHealingBeam } = await import('../src/render/bossmechfx.js');
const { drawBossGlow } = await import('../src/render/hazardart.js');
const { drawCenserSwing } = await import('../src/render/censerSwing.js');
const { sampleHeroClip } = await import('../src/render/heroanim.js');
const { SPELLS } = await import('../src/data/magic.js');
const { SPELL_SVG, spellIconHTML } = await import('../src/render/icons.js');
const { DETAIL_ART, GROUND_DETAILS } = await import('../src/render/terrainfx.js');

const dir = (d) => fileURLToPath(new URL(`../assets/${d}/`, import.meta.url));
const files = (d, re) => readdirSync(dir(d)).filter((f) => re.test(f)).map((f) => f.slice(0, -5));

// A canvas that notes the pictures drawn and the canvas calls made.
function recCtx() {
  const ctx = new Proxy({ drawn: [], calls: [], globalAlpha: 1, globalCompositeOperation: 'source-over' }, {
    get: (o, k) => (k in o ? o[k] : k === 'drawImage' ? (img) => o.drawn.push(img.src || img.tag)
      : k === 'measureText' ? () => ({ width: 40 }) : k === 'getContext' ? undefined : (...a) => o.calls.push([k, ...a])),
    set: (o, k, v) => { o[k] = v; return true; },
  });
  return ctx;
}
// A stand-in for `document`, for the baked lane and beam ribbons.
const fakeDoc = { createElement: () => ({ tag: 'ribbon', width: 0, height: 0, getContext: () => recCtx() }) };

test('the new fx, markers, medallions and ground details stay in lock-step with their files', () => {
  const fx = new Set(files('fx', /\.webp$/));
  for (const k of HAZARD_ART) assert.ok(fx.has(`fx-hazard-${k}`) && fxArt().has(`fx-hazard-${k}`), k);
  assert.deepEqual(files('fx', /^fx-hazard-/).sort(), HAZARD_ART.map((k) => `fx-hazard-${k}`).sort());
  assert.deepEqual(files('fx', /^fx-(cast|heal)-/).sort(), BOSS_CAST_ART.map((k) => `fx-${k}`).sort());
  assert.deepEqual(files('fx', /^censer-/).sort(), [...CENSER_CHAIN_ART].sort());
  for (const el of ['fire', 'water', 'earth', 'wind', 'chaos', 'blood']) assert.ok(EFFECT_ART.includes(`hit-${el}`) && fx.has(`fx-hit-${el}`), el);
  // The markers sit beside the lock-on ring, loaded directly by markerart.js.
  assert.deepEqual(files('icons', /^ui-(hover|next|aim|move)-/).sort(), GROUND_MARKER_ART.map((k) => `ui-${k}`).sort());
  // The eight Light and Flame spells wear painted medallions, and no vector is left waiting.
  for (const s of SPELLS.filter((sp) => sp.cls === 'priest' || sp.cls === 'zealot')) {
    assert.ok(existsSync(`${dir('icons')}spell-${s.id}.webp`), s.id);
    assert.match(spellIconHTML(s.id), new RegExp(`spell-${s.id}\\.webp`));
  }
  assert.deepEqual(Object.keys(SPELL_SVG), []);
  // Every ground detail but the lamp's pool of shade is painted.
  assert.deepEqual(Object.keys(GROUND_DETAILS).filter((id) => !DETAIL_ART[id]), ['lamp_pool']);
});

const at = 1000;
const hazards = (kind, squares) => squares.map((sq) => ({ ...sq, npc: 'boss', kind, sign: sq.r > 0, start: at, dur: 1800 }));
const cross = hazards('cross', [{ cx: 5, cy: 5, r: 0 }, ...[1, 2, 3].flatMap((i) => [[i, 0], [-i, 0], [0, i], [0, -i]]).map(([x, y]) => ({ cx: 5 + x, cy: 5 + y, r: 0 }))]);
const ring = hazards('ring', [[-3, -3], [0, -3], [3, -3], [-3, 0], [3, 0], [-3, 3], [0, 3], [3, 3]].map(([x, y]) => ({ cx: 9 + x, cy: 9 + y, r: 1 })));
const lane = hazards('line', [1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => ({ cx: 2 + i, cy: 2 + i, r: 0 })));
const blast = hazards('blast', [{ cx: 4, cy: 4, r: 1 }]);
const circle = [{ cx: 6, cy: 6, r: 6, npc: 'boss2', kind: 'circle', sign: false, start: at, dur: 3000, safe: { cx: 4, cy: 6, r: 1 } }];
const all = [...cross, ...ring, ...lane, ...blast, ...hazards('quake', [{ cx: 3, cy: 3, r: 3 }]), ...hazards('meteors', [{ cx: 3, cy: 3, r: 1 }]),
  ...hazards('rain', [{ cx: 1, cy: 1, r: 0 }]), ...circle];

test('boss warnings: canvas squares while the art loads, one painted marking per attack once it has', () => {
  loaded = false;
  let ctx = recCtx();
  drawBossHazards(ctx, all, 0, 0, at + 900, true, false);
  assert.deepEqual(ctx.drawn, []);
  assert.equal(ctx.calls.filter((c) => c[0] === 'fillRect').length >= all.length, true, 'square by square on the canvas');
  assert.ok(ctx.calls.some((c) => c[0] === 'fillText' && c[1] === 'SAFE'));

  loaded = true;
  globalThis.document = fakeDoc;
  try {
    ctx = recCtx();
    drawBossHazards(ctx, all, 0, 0, at + 900, true, false, 1 / 0.86);
    const n = (k) => ctx.drawn.filter((s) => s === `assets/fx/fx-hazard-${k}.webp`).length;
    assert.equal(n('cross'), 2, 'one cross over the 13 tiles (and its growing copy)');
    assert.equal(n('ring'), 2, 'one ring over the 8 squares');
    assert.equal(n('lane_end'), 1, 'one arrowhead at the lane\'s far end');
    assert.ok(ctx.drawn.includes('ribbon'), 'the lane strip, baked end to end');
    assert.equal(n('quake'), 1);
    assert.equal(n('meteor_shadow'), 1);
    assert.equal(n('tile'), 1, 'rain: a danger tile');
    assert.equal(n('circle'), 3, 'the blast, the meteor\'s rim and the big circle');
    assert.ok(n('warning') >= 1, 'the blast keeps its badge');
    assert.equal(n('safe'), 1, 'the green hole is the painted safe circle');
    assert.ok(!ctx.calls.some((c) => c[0] === 'fillText'), 'no SAFE lettering once painted');
    assert.ok(!ctx.calls.some((c) => c[0] === 'strokeRect'), 'no dashed squares once painted');
    // The falling meteor drops in as the fill completes.
    ctx = recCtx(); drawBossHazards(ctx, hazards('meteors', [{ cx: 3, cy: 3, r: 1 }]), 0, 0, at + 300, true, false);
    assert.ok(!ctx.drawn.includes('assets/fx/fx-hazard-meteor.webp'), 'not yet');
    ctx = recCtx(); drawBossHazards(ctx, hazards('meteors', [{ cx: 3, cy: 3, r: 1 }]), 0, 0, at + 1600, true, false);
    assert.ok(ctx.drawn.includes('assets/fx/fx-hazard-meteor.webp'), 'falling');
    assert.equal(ctx.globalAlpha, 1, 'opacity restored');
  } finally { delete globalThis.document; }
});

test('casts and healers: the glow under the boss, the interrupt badge, the beacon and the beam', () => {
  const boss = { def: { boss: true }, castT: 0, mech: { type: 'cast', start: at, dur: 3600, md: { name: 'Doom' } } };
  for (const ok of [false, true]) {
    loaded = ok;
    globalThis.document = ok ? fakeDoc : undefined;
    let ctx = recCtx();
    drawBossGlow(ctx, boss, 100, 100, 1.5, at + 3400, false);
    assert.equal(ctx.drawn.length, ok ? 1 : 0, 'the full glow near the end of the cast');
    ctx = recCtx(); drawBossCast(ctx, boss.mech, 100, 40, at + 500, true);
    assert.equal(ctx.drawn.includes('assets/fx/fx-cast-interrupt.webp'), ok);
    ctx = recCtx(); drawHealerMark(ctx, 50, 50, true);
    assert.equal(ctx.drawn.includes('assets/fx/fx-heal-beacon.webp'), ok);
    assert.equal(ctx.calls.some((c) => c[0] === 'arc'), !ok, 'the drawn cross only as the fallback');
    const healer = { renderCenter: () => ({ x: 40, y: 40 }), mechHealer: { renderCenter: () => ({ x: 160, y: 90 }) } };
    ctx = recCtx(); drawHealingBeam(ctx, healer, 40, 40, 0, 0, at, null, true, false);
    assert.equal(ctx.drawn.includes('ribbon'), ok, 'the painted beam, laid end to end');
    assert.equal(ctx.calls.some((c) => c[0] === 'quadraticCurveTo'), !ok);
    // A boss its healers mend breathes green.
    ctx = recCtx(); drawBossGlow(ctx, { def: { boss: true }, mech: { type: 'adds', adds: [{ alive: true, hp: 5 }] } }, 0, 0, 1, at + 400, false);
    assert.equal(ctx.drawn.includes('assets/fx/fx-heal-pulse.webp'), ok);
  }
  delete globalThis.document;
});

test('the painted cast bar keeps its live progress and a drawn frame when the art is missing', () => {
  const cast = { type: 'cast', start: at, dur: 1000, md: { name: 'Doom' } };
  for (const ok of [false, true]) {
    loaded = ok;
    for (const progress of [0.25, 0.9]) {
      const ctx = recCtx();
      drawBossCast(ctx, cast, 100, 40, at + 1000 * progress, false);
      assert.equal(ctx.drawn.includes('assets/fx/fx-cast-bar.webp'), ok);
      assert.equal(ctx.calls.some((c) => c[0] === 'strokeRect'), !ok);
      const width = (ok ? 50 : 54) * progress, height = ok ? 6 : 8;
      assert.ok(ctx.calls.some((c) => c[0] === 'fillRect' && c[3] === width && c[4] === height));
      assert.ok(ctx.calls.some((c) => c[0] === 'fillText' && c[1] === 'Doom'));
    }
  }
  loaded = false;
});

test('ground markers and the aim arrow draw painted once loaded, and report false while loading', () => {
  for (const ok of [false, true]) {
    loaded = ok;
    for (const id of GROUND_MARKER_ART.filter((k) => k !== 'aim-arrow')) {
      const ctx = recCtx();
      assert.equal(drawMarker(ctx, id, 10, 10, 30), ok, id);
      assert.deepEqual(ctx.drawn, ok ? [`assets/icons/ui-${id}.webp`] : []);
    }
    const ctx = recCtx();
    assert.equal(drawAimArrow(ctx, 0, 0, 200, 60, 22), ok);
    assert.equal(ctx.drawn.length, ok ? 2 : 0, 'the band stretched, the head kept');
  }
});

test('the censer chain: painted links (or the one segment in low graphics) and the hook, the ellipses only while loading', () => {
  const stub = () => {
    const ctx = recCtx();
    ctx.getTransform = () => ({ a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 });
    return ctx;
  };
  const IMG = { complete: true, naturalWidth: 125, naturalHeight: 143, src: 'weapon' };
  const frame = (u, more = {}) => ({ ...sampleHeroClip('censer', u, { kind: 'combat', jobClass: 'zealot', weapon: 'censer', ...more }) });
  for (const ok of [false, true]) {
    loaded = ok;
    for (const low of [false, true]) {
      const ctx = stub();
      assert.ok(drawCenserSwing(ctx, IMG, frame(0.5, { low }), 14.7, -7.1, 20.8, { time: 1000, jobClass: 'zealot' }));
      const pics = ctx.drawn.filter((s) => /censer-/.test(s));
      if (!ok) { assert.deepEqual(pics, []); assert.ok(ctx.calls.some((c) => c[0] === 'ellipse')); continue; }
      assert.ok(!ctx.calls.some((c) => c[0] === 'ellipse'), 'no drawn links');
      assert.ok(pics.includes('assets/fx/censer-hook.webp'));
      if (low) assert.ok(pics.includes('assets/fx/censer-chain.webp') && !pics.includes('assets/fx/censer-link.webp'));
      else assert.ok(pics.filter((s) => /censer-link/.test(s)).length >= 3, 'three links or more');
    }
  }
});
